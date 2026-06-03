import { describe, it, expect } from 'vitest';
import { CuentaContable } from '../../src/domain/contabilidad/CuentaContable.js';

describe('CuentaContable Shadowing Fix', () => {
  it('should be able to call naturaleza() method without shadowing', () => {
    const cuenta = new CuentaContable({
      codigo: '1.1.1.01',
      nombre: 'Caja',
      tipo: 'activo',
      naturaleza: 'deudora'
    });

    // This will fail because cuenta.naturaleza is 'deudora' (a string), not a function
    expect(typeof cuenta.naturaleza).toBe('function');
    expect(cuenta.naturaleza()).toBe('deudor');
  });

  it('should use inferred naturaleza if not provided', () => {
    const cuenta = new CuentaContable({
      codigo: '1.1.1.01',
      nombre: 'Caja',
      tipo: 'activo'
    });

    expect(typeof cuenta.naturaleza).toBe('function');
    expect(cuenta.naturaleza()).toBe('deudor');
  });

  it('should return acreedor for pasivo accounts', () => {
    const cuenta = new CuentaContable({
      codigo: '2.1.1.01',
      nombre: 'Proveedores',
      tipo: 'pasivo'
    });

    expect(cuenta.naturaleza()).toBe('acreedor');
  });
});
