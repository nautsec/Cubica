import { ObtenerDeclaracionIVA } from '../../src/application/contabilidad/ObtenerDeclaracionIVA.js';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function testEjecutarLlamadaARepoConFiltros() {
  console.log('Running testEjecutarLlamadaARepoConFiltros...');

  let capturedFilters = null;
  const mockFacturaRepo = {
    listar: async (filtros) => {
      capturedFilters = filtros;
      // In real scenario, the repo would filter these. 
      // We return only what matches the expected filters to simulate repo behavior.
      return [
        {
          id: 1,
          fechaEmision: '2023-05-15',
          estado: 'pagado',
          calcularTotal: () => 1190
        }
      ];
    }
  };

  const mockGastoRepo = {
    listar: async ({ periodo }) => {
      assert(periodo === '2023-05', `Expected periodo 2023-05, got ${periodo}`);
      return [];
    }
  };

  const useCase = new ObtenerDeclaracionIVA(mockFacturaRepo, mockGastoRepo);
  const resultado = await useCase.ejecutar({ periodo: '2023-05' });

  // Current behavior verification: it should return only 1 venta (id 1)
  // because id 2 is wrong month and id 3 is anulado.
  assert(resultado.ventas.length === 1, `Expected 1 venta, got ${resultado.ventas.length}`);
  assert(resultado.ventas[0].id === 1, `Expected venta id 1, got ${resultado.ventas[0].id}`);

  // WE WANT IT TO CALL WITH FILTERS:
  console.log('Captured filters:', capturedFilters);
  
  assert(capturedFilters.fechaInicio instanceof Date, 'Expected fechaInicio to be a Date');
  assert(capturedFilters.fechaFin instanceof Date, 'Expected fechaFin to be a Date');
  assert(capturedFilters.estadoNot === 'anulado', 'Expected estadoNot to be "anulado"');

  const inicioStr = capturedFilters.fechaInicio.toISOString().split('T')[0];
  const finStr = capturedFilters.fechaFin.toISOString().split('T')[0];
  
  assert(inicioStr === '2023-05-01', `Expected fechaInicio 2023-05-01, got ${inicioStr}`);
  assert(finStr === '2023-05-31', `Expected fechaFin 2023-05-31, got ${finStr}`);

  console.log('✅ testEjecutarLlamadaARepoConFiltros passed (with filters)');
}

async function runTests() {
  try {
    await testEjecutarLlamadaARepoConFiltros();
    process.exit(0);
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

runTests();
