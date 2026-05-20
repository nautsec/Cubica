
import 'dotenv/config';
import { eventBus } from './src/infrastructure/events/EventBus.js';
import { GenerarLiquidacion } from './src/application/rrhh/GenerarLiquidacion.js';
import { CambiarEstadoLiquidacion } from './src/application/rrhh/CambiarEstadoLiquidacion.js';
import { Liquidacion } from './src/domain/rrhh/Liquidacion.js';

// Mock Repositories
const mockLiquidacionRepo = {
  guardar: async (liq) => {
    liq.id = liq.id || 1;
    return liq;
  },
  buscarPorEmpleadoYPeriodo: async () => null,
  buscarPorId: async (id) => new Liquidacion({
    id,
    empleadoId: 1,
    periodo: '202605',
    sueldoBase: 1000000,
    diasTrabajados: 30,
    diasHabiles: 30,
    estado: 'emitida'
  }).recalcular()
};

const mockEmpleadoRepo = {
  buscarPorId: async (id) => ({
    id,
    sueldoBase: 1000000,
    tasaAfp: 0.11,
    tasaSalud: 0.07
  })
};

const mockAsistenciaRepo = {
  listarPorEmpleadoYPeriodo: async () => [
    { esDiaTrabajado: true, horasExtra: 0 },
    { esDiaTrabajado: true, horasExtra: 2 }
  ]
};

async function test() {
  console.log('--- Testing GenerarLiquidacion Event Payload ---');
  const generar = new GenerarLiquidacion(mockLiquidacionRepo, mockEmpleadoRepo, mockAsistenciaRepo);
  
  eventBus.subscribe('LIQUIDACION_GENERADA', (data) => {
    console.log('LIQUIDACION_GENERADA received:');
    console.log(`- empleadoId: ${data.empleadoId}`);
    console.log(`- montoLiquido: ${data.montoLiquido}`);
    console.log(`- totalHaberes: ${data.totalHaberes}`);
    console.log(`- montoAfp: ${data.montoAfp}`);
    if (data.montoLiquido > 0 && data.totalHaberes > 0) {
      console.log('PASS: Payload contains expected fields');
    } else {
      console.log('FAIL: Payload missing expected fields');
    }
  });

  await generar.ejecutar({ empleadoId: 1, periodo: '202605' });

  console.log('\n--- Testing CambiarEstadoLiquidacion Event Payload ---');
  const cambiar = new CambiarEstadoLiquidacion(mockLiquidacionRepo);

  eventBus.subscribe('LIQUIDACION_PAGADA', (data) => {
    console.log('LIQUIDACION_PAGADA received:');
    console.log(`- empleadoId: ${data.empleadoId}`);
    console.log(`- montoLiquido: ${data.montoLiquido}`);
    console.log(`- fechaPago: ${data.fechaPago}`);
    if (data.montoLiquido > 0 && data.fechaPago === '2026-05-31') {
      console.log('PASS: Payload contains expected fields');
    } else {
      console.log('FAIL: Payload missing or incorrect fields');
    }
  });

  await cambiar.ejecutar(1, 'pagada', { fechaPago: '2026-05-31' });
}

test().catch(console.error);
