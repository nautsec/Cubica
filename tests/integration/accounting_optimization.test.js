import 'dotenv/config';
import '../../src/infrastructure/database/models/associations.js';
import sequelize from '../../src/infrastructure/database/connection.js';
import { SequelizeFacturaRepository } from '../../src/infrastructure/repositories/SequelizeFacturaRepository.js';
import { SequelizeGastoRepository } from '../../src/infrastructure/repositories/SequelizeGastoRepository.js';
import { SequelizeCuentaRepository } from '../../src/infrastructure/repositories/SequelizeCuentaRepository.js';
import { SequelizeAsientoRepository } from '../../src/infrastructure/repositories/SequelizeAsientoRepository.js';
import { ObtenerDeclaracionIVA } from '../../src/application/contabilidad/ObtenerDeclaracionIVA.js';
import { ObtenerLibroMayor } from '../../src/application/contabilidad/ObtenerLibroMayor.js';
import FacturaModel from '../../src/infrastructure/database/models/FacturaModel.js';
import GastoModel from '../../src/infrastructure/database/models/GastoModel.js';
import CuentaContableModel from '../../src/infrastructure/database/models/CuentaContableModel.js';
import AsientoContableModel from '../../src/infrastructure/database/models/AsientoContableModel.js';
import LineaAsientoModel from '../../src/infrastructure/database/models/LineaAsientoModel.js';
import ConfiguracionModel from '../../src/infrastructure/database/models/ConfiguracionModel.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function cleanDatabase() {
  // Order matters for foreign keys
  await LineaAsientoModel.destroy({ where: {} });
  await AsientoContableModel.destroy({ where: {} });
  await FacturaModel.destroy({ where: {} });
  await GastoModel.destroy({ where: {} });
  await CuentaContableModel.destroy({ where: {} });
}

async function testObtenerDeclaracionIVA() {
  console.log('Testing ObtenerDeclaracionIVA optimization...');
  const facturaRepo = new SequelizeFacturaRepository();
  const gastoRepo = new SequelizeGastoRepository();
  const useCase = new ObtenerDeclaracionIVA(facturaRepo, gastoRepo);

  await FacturaModel.destroy({ where: {} });
  // Ensure default configuration for Folio
  await ConfiguracionModel.findOrCreate({ where: { clave: 'factura_prefijo' }, defaults: { valor: 'F' } });
  await ConfiguracionModel.findOrCreate({ where: { clave: 'factura_siguiente_numero' }, defaults: { valor: '1' } });

  // 1. Create two Factura objects: one for "2026-05-10" and one for "2026-04-10"
  // Factura in May
  await facturaRepo.guardar({
    clienteId: 1,
    clienteNombre: 'Cliente May',
    fechaEmision: '2026-05-10',
    estado: 'pagado',
    items: [{ cantidad: 1, precioUnitario: 100000 }] // Total = 119000
  });

  // Factura in April
  await facturaRepo.guardar({
    clienteId: 1,
    clienteNombre: 'Cliente April',
    fechaEmision: '2026-04-10',
    estado: 'pagado',
    items: [{ cantidad: 1, precioUnitario: 100000 }]
  });

  // 2. Call ObtenerDeclaracionIVA.ejecutar({ periodo: '2026-05' })
  const result = await useCase.ejecutar({ periodo: '2026-05' });

  // 3. Verify that ONLY the May invoice is included in the totals
  assert(result.ventas.length === 1, `Expected 1 sale in May, got ${result.ventas.length}`);
  assert(result.ventas[0].clienteNombre === 'Cliente May', `Expected 'Cliente May', got ${result.ventas[0].clienteNombre}`);
  
  // Total = 119000. Neto = 100000. IVA = 19000.
  assert(result.totalVentasNeto === 100000, `Expected neto 100000, got ${result.totalVentasNeto}`);
  assert(result.debitoFiscal === 19000, `Expected debito 19000, got ${result.debitoFiscal}`);

  console.log('✅ testObtenerDeclaracionIVA passed');
}

async function testObtenerLibroMayor() {
  console.log('Testing ObtenerLibroMayor optimization...');
  const cuentaRepo = new SequelizeCuentaRepository();
  const asientoRepo = new SequelizeAsientoRepository();
  const useCase = new ObtenerLibroMayor(cuentaRepo, asientoRepo);

  // 1. Select a CuentaContable
  const cuenta = await cuentaRepo.guardar({
    codigo: '1.1.01.01',
    nombre: 'Caja Test',
    tipo: 'activo',
    naturaleza: 'deudora'
  });

  const cuentaId = cuenta.id;

  // 2. Create a confirmed Asiento with a movement for "2026-04-15" (e.g., $10,000)
  const a1 = await AsientoContableModel.create({
    fecha: '2026-04-15',
    concepto: 'Saldo Inicial April',
    estado: 'confirmado',
    periodo: '2026-04'
  });
  await LineaAsientoModel.create({ asientoId: a1.id, cuentaId, debe: 10000, haber: 0 });

  // 3. Create another confirmed Asiento with a movement for "2026-05-15" (e.g., $5,000)
  const a2 = await AsientoContableModel.create({
    fecha: '2026-05-15',
    concepto: 'Movimiento May',
    estado: 'confirmado',
    periodo: '2026-05'
  });
  await LineaAsientoModel.create({ asientoId: a2.id, cuentaId, debe: 5000, haber: 0 });

  // 4. Call ObtenerLibroMayor.ejecutar({ cuentaId, fechaInicio: '2026-05-01' })
  const result = await useCase.ejecutar({ cuentaId, fechaInicio: '2026-05-01' });

  // 5. Verify:
  // saldoInicial must be $10,000
  assert(result.saldoInicial === 10000, `Expected saldoInicial 10000, got ${result.saldoInicial}`);
  // movimientos must only contain the May movement
  assert(result.movimientos.length === 1, `Expected 1 movement in May, got ${result.movimientos.length}`);
  assert(result.movimientos[0].concepto === 'Movimiento May', `Expected 'Movimiento May', got ${result.movimientos[0].concepto}`);
  // saldoFinal must be $15,000
  assert(result.saldoFinal === 15000, `Expected saldoFinal 15000, got ${result.saldoFinal}`);

  console.log('✅ testObtenerLibroMayor passed');
}

async function runTests() {
  try {
    await cleanDatabase();
    await testObtenerDeclaracionIVA();
    await testObtenerLibroMayor();
    console.log('\nAll integration tests passed');
    // await cleanDatabase(); // Optional: clean after tests
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    process.exit(1);
  }
}

runTests();
