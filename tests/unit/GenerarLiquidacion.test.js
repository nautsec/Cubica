import { GenerarLiquidacion } from '../../src/application/rrhh/GenerarLiquidacion.js';
import { Liquidacion } from '../../src/domain/rrhh/Liquidacion.js';
import assert from 'node:assert';
import { describe, it, beforeEach } from 'node:test';

describe('GenerarLiquidacion Unit Test', () => {
  let liquidacionRepo;
  let empleadoRepo;
  let asistenciaRepo;
  let useCase;

  beforeEach(() => {
    liquidacionRepo = {
      guardar: async (liq) => liq,
      buscarPorEmpleadoYPeriodo: async () => null,
    };
    empleadoRepo = {
      buscarPorId: async () => ({
        id: 1,
        sueldoBase: 1000000,
        tasaAfp: 0.10,
        tasaSalud: 0.07,
        tipoContrato: 'plazo_fijo'
      }),
    };
    asistenciaRepo = {
      listarPorEmpleadoYPeriodo: async () => Array(30).fill({ esDiaTrabajado: true, horasExtra: 0 }),
    };

    useCase = new GenerarLiquidacion(liquidacionRepo, empleadoRepo, asistenciaRepo);
  });

  it('debe pasar el tipoContrato al recalcular la liquidación y afectar los montos', async () => {
    const res = await useCase.ejecutar({
      empleadoId: 1,
      periodo: '202603',
    });

    // Si es plazo_fijo, montoAfcEmpleado debe ser 0 y montoAfcEmpleador debe ser 3% de sueldo imponible
    // sueldoBase = 1.000.000, diasTrabajados = 30, diasHabiles = 30
    // sueldoProporcional = 1.000.000
    // Gratificación es 25% de 1.000.000 = 250.000, pero topada.
    // topeMensualGratificacion = (4.75 * 500.000) / 12 = 197.917
    // sueldoImponible = 1.000.000 + 197.917 = 1.197.917
    // montoAfcEmpleador = 1.197.917 * 0.03 = 35.938
    
    assert.strictEqual(res.montoAfcEmpleado, 0);
    assert.ok(res.montoAfcEmpleador > 0);
    assert.strictEqual(res.montoAfcEmpleador, 35938);
  });

  it('debe pasar tipoContrato indefinido y calcular AFC empleado', async () => {
    empleadoRepo.buscarPorId = async () => ({
      id: 1,
      sueldoBase: 1000000,
      tasaAfp: 0.10,
      tasaSalud: 0.07,
      tipoContrato: 'indefinido'
    });

    const res = await useCase.ejecutar({
      empleadoId: 1,
      periodo: '202603',
    });

    // Si es indefinido, montoAfcEmpleado debe ser 0.6% de sueldo imponible
    // montoAfcEmpleado = 1.197.917 * 0.006 = 7.188
    
    assert.strictEqual(res.montoAfcEmpleado, 7188);
  });

  it('debe usar el sueldoBase y tasas del empleado', async () => {
    const res = await useCase.ejecutar({
      empleadoId: 1,
      periodo: '202603',
    });

    assert.strictEqual(res.sueldoBase, 1000000);
    assert.strictEqual(res.tasaAfp, 0.10);
    assert.strictEqual(res.tasaSalud, 0.07);
  });
});
