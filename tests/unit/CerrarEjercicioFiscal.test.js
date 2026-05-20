import { CerrarEjercicioFiscal } from '../../src/application/contabilidad/CerrarEjercicioFiscal.js';
import { AsientoContable } from '../../src/domain/contabilidad/AsientoContable.js';
import assert from 'node:assert';
import { describe, it } from 'node:test';

// Mocks simples
const mockCuentaRepo = {
  listar: async () => [
    { id: 1, codigo: '4.1.01.001', nombre: 'Ventas', tipo: 'ingreso', naturaleza: () => 'acreedor' },
    { id: 2, codigo: '5.1.01.001', nombre: 'Costo Ventas', tipo: 'costo', naturaleza: () => 'deudor' },
    { id: 3, codigo: '5.2.01.001', nombre: 'Sueldos', tipo: 'gasto', naturaleza: () => 'deudor' },
  ],
  buscarPorCodigo: async (codigo) => {
    if (codigo === '3.2.01.001') return { id: 10, codigo: '3.2.01.001', nombre: 'Utilidad del Ejercicio', tipo: 'patrimonio', naturaleza: () => 'acreedor' };
    if (codigo === '3.2.02.001') return { id: 11, codigo: '3.2.02.001', nombre: 'Pérdida del Ejercicio', tipo: 'patrimonio', naturaleza: () => 'deudor' };
    return null;
  }
};

const mockAsientoRepo = {
  listar: async () => [], // Ningún cierre previo
  obtenerSaldosPorCuenta: async ({ anio }) => [
    { cuentaId: 1, sumaDebe: 0, sumaHaber: 1000 }, // Ventas: 1000 Haber
    { cuentaId: 2, sumaDebe: 400, sumaHaber: 0 },  // Costo: 400 Debe
    { cuentaId: 3, sumaDebe: 100, sumaHaber: 0 },  // Gasto: 100 Debe
  ],
  guardar: async (asiento) => asiento
};

describe('CerrarEjercicioFiscal Unit Test', () => {
  it('debe calcular utilidad neta y crear asiento de cierre correctamente', async () => {
    const useCase = new CerrarEjercicioFiscal(mockCuentaRepo, mockAsientoRepo);
    const asiento = await useCase.ejecutar({ anio: 2023 });

    assert.strictEqual(asiento instanceof AsientoContable, true);
    assert.strictEqual(asiento.tipo, 'cierre');
    assert.strictEqual(asiento.periodo, '2023-12');
    
    // Lineas: 3 de resultado + 1 de patrimonio = 4 líneas
    assert.strictEqual(asiento.lineas.length, 4);

    // Ventas (Acreedora) -> Debe 1000
    const lVentas = asiento.lineas.find(l => l.cuentaId === 1);
    assert.strictEqual(lVentas.debe, 1000);
    assert.strictEqual(lVentas.haber, 0);

    // Costos (Deudora) -> Haber 400
    const lCostos = asiento.lineas.find(l => l.cuentaId === 2);
    assert.strictEqual(lCostos.debe, 0);
    assert.strictEqual(lCostos.haber, 400);

    // Gastos (Deudora) -> Haber 100
    const lGastos = asiento.lineas.find(l => l.cuentaId === 3);
    assert.strictEqual(lGastos.debe, 0);
    assert.strictEqual(lGastos.haber, 100);

    // Patrimonio (Utilidad 500) -> Haber 500
    const lPatrimonio = asiento.lineas.find(l => l.cuentaId === 10);
    assert.strictEqual(lPatrimonio.haber, 500);
    assert.strictEqual(lPatrimonio.debe, 0);

    assert.strictEqual(asiento.estaCuadrado, true);
  });

  it('debe lanzar error si ya existe un cierre para el año', async () => {
    const mockAsientoRepoConCierre = {
      ...mockAsientoRepo,
      listar: async () => [{ id: 99, tipo: 'cierre' }]
    };
    const useCase = new CerrarEjercicioFiscal(mockCuentaRepo, mockAsientoRepoConCierre);

    await assert.rejects(
      () => useCase.ejecutar({ anio: 2023 }),
      { message: 'El ejercicio fiscal 2023 ya ha sido cerrado.' }
    );
  });
});
