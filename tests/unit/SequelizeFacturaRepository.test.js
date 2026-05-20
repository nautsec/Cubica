import 'dotenv/config';
import '../../src/infrastructure/database/models/associations.js';
import sequelize from '../../src/infrastructure/database/connection.js';
import { SequelizeFacturaRepository } from '../../src/infrastructure/repositories/SequelizeFacturaRepository.js';
import FacturaModel from '../../src/infrastructure/database/models/FacturaModel.js';
import ConfiguracionModel from '../../src/infrastructure/database/models/ConfiguracionModel.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function testListarConFiltrosDeFechaYEstado() {
  console.log('Testing listar with date range and estadoNot filters...');
  const repo = new SequelizeFacturaRepository();

  // Setup data
  await FacturaModel.destroy({ where: {} });
  await ConfiguracionModel.findOrCreate({ where: { clave: 'factura_prefijo' }, defaults: { valor: 'F' } });
  await ConfiguracionModel.findOrCreate({ where: { clave: 'factura_siguiente_numero' }, defaults: { valor: '1' } });

  await repo.guardar({
    clienteId: 1,
    clienteNombre: 'Cliente 1',
    fechaEmision: '2023-01-01',
    estado: 'pagado',
    items: []
  });
  await repo.guardar({
    clienteId: 1,
    clienteNombre: 'Cliente 1',
    fechaEmision: '2023-01-15',
    estado: 'pendiente',
    items: []
  });
  await repo.guardar({
    clienteId: 1,
    clienteNombre: 'Cliente 1',
    fechaEmision: '2023-02-01',
    estado: 'anulado',
    items: []
  });

  // Test fechaInicio
  const res1 = await repo.listar({ fechaInicio: '2023-01-10' });
  assert(res1.length === 2, `Expected 2 facturas for fechaInicio 2023-01-10, got ${res1.length}`);

  // Test fechaFin
  const res2 = await repo.listar({ fechaFin: '2023-01-20' });
  assert(res2.length === 2, `Expected 2 facturas for fechaFin 2023-01-20, got ${res2.length}`);

  // Test fechaInicio and fechaFin
  const res3 = await repo.listar({ fechaInicio: '2023-01-10', fechaFin: '2023-01-20' });
  assert(res3.length === 1, `Expected 1 factura for range 2023-01-10 to 2023-01-20, got ${res3.length}`);
  assert(res3[0].fechaEmision === '2023-01-15', `Expected date 2023-01-15, got ${res3[0].fechaEmision}`);

  // Test estadoNot
  const res4 = await repo.listar({ estadoNot: 'anulado' });
  assert(res4.length === 2, `Expected 2 non-anulada facturas, got ${res4.length}`);
  assert(res4.every(f => f.estado !== 'anulado'), 'Found an anulada factura when filtering by estadoNot');

  console.log('✅ testListarConFiltrosDeFechaYEstado passed');
}

async function runTests() {
  try {
    await testListarConFiltrosDeFechaYEstado();
    console.log('\nAll tests passed');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    process.exit(1);
  }
}

runTests();
