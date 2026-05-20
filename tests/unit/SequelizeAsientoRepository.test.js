import 'dotenv/config';
import '../../src/infrastructure/database/models/associations.js';
import sequelize from '../../src/infrastructure/database/connection.js';
import { SequelizeAsientoRepository } from '../../src/infrastructure/repositories/SequelizeAsientoRepository.js';
import AsientoContableModel from '../../src/infrastructure/database/models/AsientoContableModel.js';
import LineaAsientoModel from '../../src/infrastructure/database/models/LineaAsientoModel.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function testAsientoRepositoryFiltrosYAcumulado() {
  console.log('Testing Asiento Repository filters and accumulated balance...');
  const repo = new SequelizeAsientoRepository();

  // Limpiar datos
  await LineaAsientoModel.destroy({ where: {} });
  await AsientoContableModel.destroy({ where: {} });

  // Crear asientos de prueba
  // 1. Asiento en el pasado
  const a1 = await AsientoContableModel.create({
    fecha: '2023-01-01',
    concepto: 'Apertura',
    estado: 'confirmado',
    periodo: '2023-01'
  });
  await LineaAsientoModel.create({ asientoId: a1.id, cuentaId: 10, debe: 1000, haber: 0 });

  // 2. Asiento en el rango
  const a2 = await AsientoContableModel.create({
    fecha: '2023-01-15',
    concepto: 'Venta',
    estado: 'confirmado',
    periodo: '2023-01'
  });
  await LineaAsientoModel.create({ asientoId: a2.id, cuentaId: 10, debe: 500, haber: 0 });

  // 3. Asiento fuera del rango (futuro)
  const a3 = await AsientoContableModel.create({
    fecha: '2023-02-01',
    concepto: 'Gasto',
    estado: 'confirmado',
    periodo: '2023-02'
  });
  await LineaAsientoModel.create({ asientoId: a3.id, cuentaId: 10, debe: 0, haber: 200 });

  // Test obtenerMovimientosPorCuenta con rango
  const movs = await repo.obtenerMovimientosPorCuenta(10, { fechaInicio: '2023-01-10', fechaFin: '2023-01-20' });
  assert(movs.length === 1, `Expected 1 movement in range, got ${movs.length}`);
  assert(movs[0].concepto === 'Venta', `Expected 'Venta', got ${movs[0].concepto}`);

  // Test obtenerSaldoAcumuladoAntesDe
  const saldo = await repo.obtenerSaldoAcumuladoAntesDe(10, '2023-01-10');
  assert(saldo.sumaDebe === 1000, `Expected sumaDebe 1000, got ${saldo.sumaDebe}`);
  assert(saldo.sumaHaber === 0, `Expected sumaHaber 0, got ${saldo.sumaHaber}`);

  const saldo2 = await repo.obtenerSaldoAcumuladoAntesDe(10, '2023-02-01');
  assert(saldo2.sumaDebe === 1500, `Expected sumaDebe 1500, got ${saldo2.sumaDebe}`);
  assert(saldo2.sumaHaber === 0, `Expected sumaHaber 0, got ${saldo2.sumaHaber}`);

  console.log('✅ testAsientoRepositoryFiltrosYAcumulado passed');
}

async function runTests() {
  try {
    await testAsientoRepositoryFiltrosYAcumulado();
    console.log('\nAll tests passed');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    process.exit(1);
  }
}

runTests();
