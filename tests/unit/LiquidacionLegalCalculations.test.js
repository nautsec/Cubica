import { Liquidacion } from '../../src/domain/rrhh/Liquidacion.js';
import assert from 'node:assert';
import { describe, it } from 'node:test';

describe('Liquidacion Legal Calculations Unit Test', () => {
  const IMM = 500000;

  it('Escenario 1: Contrato Indefinido - Gratificación no topada', () => {
    // Sueldo Base: $500,000.
    // Contract: 'indefinido'.
    // Expected Gratification: $125,000 (25% of 500k).
    // Expected AFC (Employee): $3,750 (0.6% of imponible: 500k + 125k = 625k).
    
    const liq = new Liquidacion({
      sueldoBase: 500000,
      diasHabiles: 30,
      diasTrabajados: 30
    });

    liq.recalcular({ tipoContrato: 'indefinido' });

    assert.strictEqual(liq.montoGratificacion, 125000, 'La gratificación debe ser el 25% del sueldo base');
    
    const sueldoImponible = 500000 + 125000;
    const expectedAfcEmpleado = Math.round(sueldoImponible * 0.006);
    assert.strictEqual(liq.montoAfcEmpleado, expectedAfcEmpleado, 'El AFC empleado debe ser el 0.6% del sueldo imponible');
    assert.strictEqual(liq.montoAfcEmpleado, 3750);
  });

  it('Escenario 2: Contrato Indefinido - Gratificación topada', () => {
    // Sueldo Base: $1,500,000.
    // Contract: 'indefinido'.
    // IMM: $500,000.
    // Expected Gratification: ~$197,917 (4.75 * IMM / 12).
    // Expected AFC (Employee): 0.6% of (SueldoBase + CappedGratification).
    
    const liq = new Liquidacion({
      sueldoBase: 1500000,
      diasHabiles: 30,
      diasTrabajados: 30
    });

    liq.recalcular({ tipoContrato: 'indefinido' });

    const expectedTopeGratificacion = Math.round((4.75 * IMM) / 12); // 197917
    assert.strictEqual(liq.montoGratificacion, expectedTopeGratificacion, 'La gratificación debe estar topada');
    assert.strictEqual(liq.montoGratificacion, 197917);

    const sueldoImponible = 1500000 + 197917;
    const expectedAfcEmpleado = Math.round(sueldoImponible * 0.006);
    assert.strictEqual(liq.montoAfcEmpleado, expectedAfcEmpleado, 'El AFC empleado debe ser el 0.6% del sueldo imponible (con gratificación topada)');
    assert.strictEqual(liq.montoAfcEmpleado, 10188);
  });

  it('Escenario 3: Contrato Plazo Fijo', () => {
    // Sueldo Base: $800,000.
    // Contract: 'plazo_fijo'.
    // Expected AFC (Employee): $0.
    // Expected AFC (Employer): $24,000 + 3% of gratification (Total 3% of imponible).
    
    const liq = new Liquidacion({
      sueldoBase: 800000,
      diasHabiles: 30,
      diasTrabajados: 30
    });

    liq.recalcular({ tipoContrato: 'plazo_fijo' });

    // Gratificación: 25% de 800k = 200k. Tope = 197917. Se usa el tope.
    assert.strictEqual(liq.montoGratificacion, 197917);

    const sueldoImponible = 800000 + 197917; // 997917
    assert.strictEqual(liq.montoAfcEmpleado, 0, 'El AFC empleado debe ser 0 para contrato a plazo fijo');
    
    const expectedAfcEmpleador = Math.round(sueldoImponible * 0.03);
    assert.strictEqual(liq.montoAfcEmpleador, expectedAfcEmpleador, 'El AFC empleador debe ser el 3% del sueldo imponible');
    assert.strictEqual(liq.montoAfcEmpleador, 29938);
  });
});
