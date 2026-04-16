import { CuentaContable } from '../../domain/contabilidad/CuentaContable.js';

/** Plan de Cuentas oficial SII Chile — PYMES */
const PLAN_CUENTAS_SII = [
  // ── ACTIVO ──────────────────────────────────────────────────────────────────
  { codigo: '1', nombre: 'Activo', tipo: 'activo', nivel: 1, codigoPadre: null, esDetalle: false },
  { codigo: '1-01', nombre: 'Activo Circulante', tipo: 'activo', nivel: 2, codigoPadre: '1', esDetalle: false },
  { codigo: '1-01-001', nombre: 'Caja y Bancos', tipo: 'activo', nivel: 3, codigoPadre: '1-01', esDetalle: true },
  { codigo: '1-01-002', nombre: 'Cuentas por Cobrar Clientes', tipo: 'activo', nivel: 3, codigoPadre: '1-01', esDetalle: true },
  { codigo: '1-01-003', nombre: 'IVA Crédito Fiscal', tipo: 'activo', nivel: 3, codigoPadre: '1-01', esDetalle: true },
  { codigo: '1-01-004', nombre: 'Existencias / Inventario', tipo: 'activo', nivel: 3, codigoPadre: '1-01', esDetalle: true },
  { codigo: '1-01-005', nombre: 'Gastos Pagados por Anticipado', tipo: 'activo', nivel: 3, codigoPadre: '1-01', esDetalle: true },
  { codigo: '1-10', nombre: 'Activo Fijo', tipo: 'activo', nivel: 2, codigoPadre: '1', esDetalle: false },
  { codigo: '1-10-001', nombre: 'Maquinaria y Equipos', tipo: 'activo', nivel: 3, codigoPadre: '1-10', esDetalle: true },
  { codigo: '1-10-002', nombre: 'Vehículos', tipo: 'activo', nivel: 3, codigoPadre: '1-10', esDetalle: true },
  { codigo: '1-10-003', nombre: 'Muebles y Útiles', tipo: 'activo', nivel: 3, codigoPadre: '1-10', esDetalle: true },
  { codigo: '1-10-004', nombre: 'Equipos Computacionales', tipo: 'activo', nivel: 3, codigoPadre: '1-10', esDetalle: true },
  { codigo: '1-10-005', nombre: 'Depreciación Acumulada', tipo: 'activo', nivel: 3, codigoPadre: '1-10', esDetalle: true },

  // ── PASIVO ──────────────────────────────────────────────────────────────────
  { codigo: '2', nombre: 'Pasivo', tipo: 'pasivo', nivel: 1, codigoPadre: null, esDetalle: false },
  { codigo: '2-01', nombre: 'Pasivo Circulante', tipo: 'pasivo', nivel: 2, codigoPadre: '2', esDetalle: false },
  { codigo: '2-01-001', nombre: 'Cuentas por Pagar Proveedores', tipo: 'pasivo', nivel: 3, codigoPadre: '2-01', esDetalle: true },
  { codigo: '2-01-002', nombre: 'IVA Débito Fiscal', tipo: 'pasivo', nivel: 3, codigoPadre: '2-01', esDetalle: true },
  { codigo: '2-01-003', nombre: 'Retenciones por Pagar', tipo: 'pasivo', nivel: 3, codigoPadre: '2-01', esDetalle: true },
  { codigo: '2-01-004', nombre: 'Préstamos Bancarios CP', tipo: 'pasivo', nivel: 3, codigoPadre: '2-01', esDetalle: true },
  { codigo: '2-01-005', nombre: 'Remuneraciones por Pagar', tipo: 'pasivo', nivel: 3, codigoPadre: '2-01', esDetalle: true },
  { codigo: '2-10', nombre: 'Pasivo Largo Plazo', tipo: 'pasivo', nivel: 2, codigoPadre: '2', esDetalle: false },
  { codigo: '2-10-001', nombre: 'Préstamos Bancarios LP', tipo: 'pasivo', nivel: 3, codigoPadre: '2-10', esDetalle: true },

  // ── PATRIMONIO ──────────────────────────────────────────────────────────────
  { codigo: '3', nombre: 'Patrimonio', tipo: 'patrimonio', nivel: 1, codigoPadre: null, esDetalle: false },
  { codigo: '3-01', nombre: 'Capital', tipo: 'patrimonio', nivel: 2, codigoPadre: '3', esDetalle: true },
  { codigo: '3-02', nombre: 'Utilidad del Ejercicio', tipo: 'patrimonio', nivel: 2, codigoPadre: '3', esDetalle: true },
  { codigo: '3-03', nombre: 'Reservas', tipo: 'patrimonio', nivel: 2, codigoPadre: '3', esDetalle: true },

  // ── INGRESOS ────────────────────────────────────────────────────────────────
  { codigo: '4', nombre: 'Ingresos', tipo: 'ingreso', nivel: 1, codigoPadre: null, esDetalle: false },
  { codigo: '4-01', nombre: 'Ventas Netas Afectas', tipo: 'ingreso', nivel: 2, codigoPadre: '4', esDetalle: true },
  { codigo: '4-02', nombre: 'Ventas Exentas', tipo: 'ingreso', nivel: 2, codigoPadre: '4', esDetalle: true },
  { codigo: '4-03', nombre: 'Otros Ingresos', tipo: 'ingreso', nivel: 2, codigoPadre: '4', esDetalle: true },

  // ── COSTOS ──────────────────────────────────────────────────────────────────
  { codigo: '5', nombre: 'Costos', tipo: 'costo', nivel: 1, codigoPadre: null, esDetalle: false },
  { codigo: '5-01', nombre: 'Costo de Ventas', tipo: 'costo', nivel: 2, codigoPadre: '5', esDetalle: true },

  // ── GASTOS ──────────────────────────────────────────────────────────────────
  { codigo: '6', nombre: 'Gastos', tipo: 'gasto', nivel: 1, codigoPadre: null, esDetalle: false },
  { codigo: '6-01', nombre: 'Sueldos y Salarios', tipo: 'gasto', nivel: 2, codigoPadre: '6', esDetalle: true },
  { codigo: '6-02', nombre: 'Arriendo', tipo: 'gasto', nivel: 2, codigoPadre: '6', esDetalle: true },
  { codigo: '6-03', nombre: 'Servicios Básicos', tipo: 'gasto', nivel: 2, codigoPadre: '6', esDetalle: true },
  { codigo: '6-04', nombre: 'Depreciación', tipo: 'gasto', nivel: 2, codigoPadre: '6', esDetalle: true },
  { codigo: '6-05', nombre: 'Gastos Financieros', tipo: 'gasto', nivel: 2, codigoPadre: '6', esDetalle: true },
  { codigo: '6-06', nombre: 'Otros Gastos', tipo: 'gasto', nivel: 2, codigoPadre: '6', esDetalle: true },
];

export class SeedPlanCuentasSII {
  /** @param {import('../../domain/contabilidad/ICuentaRepository.js').ICuentaRepository} cuentaRepo */
  constructor(cuentaRepo) {
    this.cuentaRepo = cuentaRepo;
  }

  /**
   * Siembra el plan de cuentas SII Chile.
   * Lanza error si ya existen cuentas para evitar duplicados.
   * @returns {Promise<number>} Cantidad de cuentas creadas.
   */
  async ejecutar() {
    const existentes = await this.cuentaRepo.listar();
    if (existentes.length > 0) {
      throw new Error(
        'El plan de cuentas ya fue inicializado. Elimine las cuentas existentes antes de volver a ejecutar el seed.'
      );
    }

    const cuentas = PLAN_CUENTAS_SII.map((data) => new CuentaContable(data));
    await this.cuentaRepo.guardarVarias(cuentas);
    return cuentas.length;
  }
}
