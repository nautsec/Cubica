import { CuentaContable } from '../../domain/contabilidad/CuentaContable.js';

/**
 * Plan de Cuentas oficial SII Chile — Estructura jerárquica de 4 niveles.
 * Naturaleza:
 *   deudora  → Activos y Gastos (aumentan con Debe)
 *   acreedora → Pasivos, Patrimonio e Ingresos (aumentan con Haber)
 *   Excepción: Depreciación Acumulada (1.2.02.*) → acreedora (cuenta de valuación)
 */
const PLAN_CUENTAS_SII = [
  // ══════════════════════════════════════════════════════
  // 1. ACTIVOS
  // ══════════════════════════════════════════════════════
  { codigo: '1', nombre: 'Activos', tipo: 'activo', naturaleza: 'deudora', nivel: 1, codigoPadre: null, esDetalle: false },

  // 1.1 Activo Corriente
  { codigo: '1.1', nombre: 'Activo Corriente', tipo: 'activo', naturaleza: 'deudora', nivel: 2, codigoPadre: '1', esDetalle: false },

  { codigo: '1.1.01', nombre: 'Caja y Bancos', tipo: 'activo', naturaleza: 'deudora', nivel: 3, codigoPadre: '1.1', esDetalle: false },
  { codigo: '1.1.01.001', nombre: 'Caja', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.1.01', esDetalle: true },
  { codigo: '1.1.01.002', nombre: 'Banco Estado Cuenta Corriente', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.1.01', esDetalle: true },
  { codigo: '1.1.01.003', nombre: 'Banco Chile Cuenta Corriente', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.1.01', esDetalle: true },

  { codigo: '1.1.02', nombre: 'Cuentas por Cobrar', tipo: 'activo', naturaleza: 'deudora', nivel: 3, codigoPadre: '1.1', esDetalle: false },
  { codigo: '1.1.02.001', nombre: 'Clientes Nacionales', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.1.02', esDetalle: true },
  { codigo: '1.1.02.002', nombre: 'Documentos por Cobrar', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.1.02', esDetalle: true },
  { codigo: '1.1.02.003', nombre: 'Letras por Cobrar', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.1.02', esDetalle: true },

  { codigo: '1.1.03', nombre: 'Existencias (Inventario)', tipo: 'activo', naturaleza: 'deudora', nivel: 3, codigoPadre: '1.1', esDetalle: false },
  { codigo: '1.1.03.001', nombre: 'Mercaderías', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.1.03', esDetalle: true },
  { codigo: '1.1.03.002', nombre: 'Materias Primas', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.1.03', esDetalle: true },
  { codigo: '1.1.03.003', nombre: 'Productos en Proceso', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.1.03', esDetalle: true },

  { codigo: '1.1.04', nombre: 'Impuestos por Recuperar', tipo: 'activo', naturaleza: 'deudora', nivel: 3, codigoPadre: '1.1', esDetalle: false },
  { codigo: '1.1.04.001', nombre: 'IVA Crédito Fiscal', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.1.04', esDetalle: true },
  { codigo: '1.1.04.002', nombre: 'PPM por Recuperar', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.1.04', esDetalle: true },
  { codigo: '1.1.04.003', nombre: 'Impuesto Renta por Recuperar', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.1.04', esDetalle: true },

  { codigo: '1.1.05', nombre: 'Otros Activos Corrientes', tipo: 'activo', naturaleza: 'deudora', nivel: 3, codigoPadre: '1.1', esDetalle: false },
  { codigo: '1.1.05.001', nombre: 'Gastos Pagados por Anticipado', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.1.05', esDetalle: true },
  { codigo: '1.1.05.002', nombre: 'Deudores Varios', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.1.05', esDetalle: true },

  // 1.2 Activo No Corriente
  { codigo: '1.2', nombre: 'Activo No Corriente', tipo: 'activo', naturaleza: 'deudora', nivel: 2, codigoPadre: '1', esDetalle: false },

  { codigo: '1.2.01', nombre: 'Propiedades, Planta y Equipo', tipo: 'activo', naturaleza: 'deudora', nivel: 3, codigoPadre: '1.2', esDetalle: false },
  { codigo: '1.2.01.001', nombre: 'Terrenos', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.2.01', esDetalle: true },
  { codigo: '1.2.01.002', nombre: 'Edificios y Construcciones', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.2.01', esDetalle: true },
  { codigo: '1.2.01.003', nombre: 'Maquinarias y Equipos', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.2.01', esDetalle: true },
  { codigo: '1.2.01.004', nombre: 'Vehículos', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.2.01', esDetalle: true },
  { codigo: '1.2.01.005', nombre: 'Muebles y Útiles', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.2.01', esDetalle: true },
  { codigo: '1.2.01.006', nombre: 'Equipos Computacionales', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.2.01', esDetalle: true },

  // Depreciación Acumulada: naturaleza acreedora (cuenta de valuación — saldo acreedor)
  { codigo: '1.2.02', nombre: 'Depreciación Acumulada', tipo: 'activo', naturaleza: 'acreedora', nivel: 3, codigoPadre: '1.2', esDetalle: false },
  { codigo: '1.2.02.001', nombre: 'Deprec. Acum. Edificios', tipo: 'activo', naturaleza: 'acreedora', nivel: 4, codigoPadre: '1.2.02', esDetalle: true },
  { codigo: '1.2.02.002', nombre: 'Deprec. Acum. Maquinarias', tipo: 'activo', naturaleza: 'acreedora', nivel: 4, codigoPadre: '1.2.02', esDetalle: true },
  { codigo: '1.2.02.003', nombre: 'Deprec. Acum. Vehículos', tipo: 'activo', naturaleza: 'acreedora', nivel: 4, codigoPadre: '1.2.02', esDetalle: true },
  { codigo: '1.2.02.004', nombre: 'Deprec. Acum. Muebles', tipo: 'activo', naturaleza: 'acreedora', nivel: 4, codigoPadre: '1.2.02', esDetalle: true },
  { codigo: '1.2.02.005', nombre: 'Deprec. Acum. Equipos Comp.', tipo: 'activo', naturaleza: 'acreedora', nivel: 4, codigoPadre: '1.2.02', esDetalle: true },

  { codigo: '1.2.03', nombre: 'Intangibles', tipo: 'activo', naturaleza: 'deudora', nivel: 3, codigoPadre: '1.2', esDetalle: false },
  { codigo: '1.2.03.001', nombre: 'Software y Licencias', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.2.03', esDetalle: true },
  { codigo: '1.2.03.002', nombre: 'Marcas y Patentes', tipo: 'activo', naturaleza: 'deudora', nivel: 4, codigoPadre: '1.2.03', esDetalle: true },

  // ══════════════════════════════════════════════════════
  // 2. PASIVOS
  // ══════════════════════════════════════════════════════
  { codigo: '2', nombre: 'Pasivos', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 1, codigoPadre: null, esDetalle: false },

  // 2.1 Pasivo Corriente
  { codigo: '2.1', nombre: 'Pasivo Corriente', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 2, codigoPadre: '2', esDetalle: false },

  { codigo: '2.1.01', nombre: 'Cuentas por Pagar', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 3, codigoPadre: '2.1', esDetalle: false },
  { codigo: '2.1.01.001', nombre: 'Proveedores Nacionales', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 4, codigoPadre: '2.1.01', esDetalle: true },
  { codigo: '2.1.01.002', nombre: 'Documentos por Pagar', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 4, codigoPadre: '2.1.01', esDetalle: true },
  { codigo: '2.1.01.003', nombre: 'Letras por Pagar', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 4, codigoPadre: '2.1.01', esDetalle: true },

  { codigo: '2.1.02', nombre: 'Impuestos por Pagar', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 3, codigoPadre: '2.1', esDetalle: false },
  { codigo: '2.1.02.001', nombre: 'IVA Débito Fiscal', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 4, codigoPadre: '2.1.02', esDetalle: true },
  { codigo: '2.1.02.002', nombre: 'IVA por Pagar (neto)', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 4, codigoPadre: '2.1.02', esDetalle: true },
  { codigo: '2.1.02.003', nombre: 'PPM por Pagar', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 4, codigoPadre: '2.1.02', esDetalle: true },
  { codigo: '2.1.02.004', nombre: 'Impuesto Único Trabajadores', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 4, codigoPadre: '2.1.02', esDetalle: true },

  { codigo: '2.1.03', nombre: 'Remuneraciones por Pagar', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 3, codigoPadre: '2.1', esDetalle: false },
  { codigo: '2.1.03.001', nombre: 'Sueldos por Pagar', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 4, codigoPadre: '2.1.03', esDetalle: true },
  { codigo: '2.1.03.002', nombre: 'Gratificaciones por Pagar', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 4, codigoPadre: '2.1.03', esDetalle: true },
  { codigo: '2.1.03.003', nombre: 'Cotizaciones Previsionales por Pagar', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 4, codigoPadre: '2.1.03', esDetalle: true },

  { codigo: '2.1.04', nombre: 'Otros Pasivos Corrientes', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 3, codigoPadre: '2.1', esDetalle: false },
  { codigo: '2.1.04.001', nombre: 'Acreedores Varios', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 4, codigoPadre: '2.1.04', esDetalle: true },
  { codigo: '2.1.04.002', nombre: 'Anticipos de Clientes', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 4, codigoPadre: '2.1.04', esDetalle: true },

  // 2.2 Pasivo No Corriente
  { codigo: '2.2', nombre: 'Pasivo No Corriente', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 2, codigoPadre: '2', esDetalle: false },

  { codigo: '2.2.01', nombre: 'Deudas a Largo Plazo', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 3, codigoPadre: '2.2', esDetalle: false },
  { codigo: '2.2.01.001', nombre: 'Préstamos Bancarios LP', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 4, codigoPadre: '2.2.01', esDetalle: true },
  { codigo: '2.2.01.002', nombre: 'Hipotecas por Pagar', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 4, codigoPadre: '2.2.01', esDetalle: true },

  { codigo: '2.2.02', nombre: 'Provisiones LP', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 3, codigoPadre: '2.2', esDetalle: false },
  { codigo: '2.2.02.001', nombre: 'Provisión Indemnización por Años de Servicio', tipo: 'pasivo', naturaleza: 'acreedora', nivel: 4, codigoPadre: '2.2.02', esDetalle: true },

  // ══════════════════════════════════════════════════════
  // 3. PATRIMONIO
  // ══════════════════════════════════════════════════════
  { codigo: '3', nombre: 'Patrimonio', tipo: 'patrimonio', naturaleza: 'acreedora', nivel: 1, codigoPadre: null, esDetalle: false },

  { codigo: '3.1', nombre: 'Capital', tipo: 'patrimonio', naturaleza: 'acreedora', nivel: 2, codigoPadre: '3', esDetalle: false },
  { codigo: '3.1.01', nombre: 'Capital Pagado', tipo: 'patrimonio', naturaleza: 'acreedora', nivel: 3, codigoPadre: '3.1', esDetalle: false },
  { codigo: '3.1.01.001', nombre: 'Capital Inicial', tipo: 'patrimonio', naturaleza: 'acreedora', nivel: 4, codigoPadre: '3.1.01', esDetalle: true },
  { codigo: '3.1.01.002', nombre: 'Aumentos de Capital', tipo: 'patrimonio', naturaleza: 'acreedora', nivel: 4, codigoPadre: '3.1.01', esDetalle: true },

  { codigo: '3.2', nombre: 'Resultados', tipo: 'patrimonio', naturaleza: 'acreedora', nivel: 2, codigoPadre: '3', esDetalle: false },
  { codigo: '3.2.01', nombre: 'Utilidades', tipo: 'patrimonio', naturaleza: 'acreedora', nivel: 3, codigoPadre: '3.2', esDetalle: false },
  { codigo: '3.2.01.001', nombre: 'Utilidad del Ejercicio', tipo: 'patrimonio', naturaleza: 'acreedora', nivel: 4, codigoPadre: '3.2.01', esDetalle: true },
  { codigo: '3.2.01.002', nombre: 'Utilidades Acumuladas', tipo: 'patrimonio', naturaleza: 'acreedora', nivel: 4, codigoPadre: '3.2.01', esDetalle: true },

  { codigo: '3.2.02', nombre: 'Pérdidas', tipo: 'patrimonio', naturaleza: 'deudora', nivel: 3, codigoPadre: '3.2', esDetalle: false },
  { codigo: '3.2.02.001', nombre: 'Pérdida del Ejercicio', tipo: 'patrimonio', naturaleza: 'deudora', nivel: 4, codigoPadre: '3.2.02', esDetalle: true },
  { codigo: '3.2.02.002', nombre: 'Pérdidas Acumuladas', tipo: 'patrimonio', naturaleza: 'deudora', nivel: 4, codigoPadre: '3.2.02', esDetalle: true },

  // ══════════════════════════════════════════════════════
  // 4. INGRESOS
  // ══════════════════════════════════════════════════════
  { codigo: '4', nombre: 'Ingresos', tipo: 'ingreso', naturaleza: 'acreedora', nivel: 1, codigoPadre: null, esDetalle: false },

  { codigo: '4.1', nombre: 'Ingresos de Explotación', tipo: 'ingreso', naturaleza: 'acreedora', nivel: 2, codigoPadre: '4', esDetalle: false },
  { codigo: '4.1.01', nombre: 'Ventas', tipo: 'ingreso', naturaleza: 'acreedora', nivel: 3, codigoPadre: '4.1', esDetalle: false },
  { codigo: '4.1.01.001', nombre: 'Ventas Netas Nacionales', tipo: 'ingreso', naturaleza: 'acreedora', nivel: 4, codigoPadre: '4.1.01', esDetalle: true },
  { codigo: '4.1.01.002', nombre: 'Ventas Netas Exportación', tipo: 'ingreso', naturaleza: 'acreedora', nivel: 4, codigoPadre: '4.1.01', esDetalle: true },
  { codigo: '4.1.01.003', nombre: 'Devoluciones y Descuentos', tipo: 'ingreso', naturaleza: 'deudora', nivel: 4, codigoPadre: '4.1.01', esDetalle: true },

  { codigo: '4.1.02', nombre: 'Otros Ingresos Operacionales', tipo: 'ingreso', naturaleza: 'acreedora', nivel: 3, codigoPadre: '4.1', esDetalle: false },
  { codigo: '4.1.02.001', nombre: 'Ingresos por Servicios', tipo: 'ingreso', naturaleza: 'acreedora', nivel: 4, codigoPadre: '4.1.02', esDetalle: true },
  { codigo: '4.1.02.002', nombre: 'Comisiones Ganadas', tipo: 'ingreso', naturaleza: 'acreedora', nivel: 4, codigoPadre: '4.1.02', esDetalle: true },

  { codigo: '4.2', nombre: 'Ingresos No Operacionales', tipo: 'ingreso', naturaleza: 'acreedora', nivel: 2, codigoPadre: '4', esDetalle: false },
  { codigo: '4.2.01', nombre: 'Ingresos Financieros', tipo: 'ingreso', naturaleza: 'acreedora', nivel: 3, codigoPadre: '4.2', esDetalle: false },
  { codigo: '4.2.01.001', nombre: 'Intereses Ganados', tipo: 'ingreso', naturaleza: 'acreedora', nivel: 4, codigoPadre: '4.2.01', esDetalle: true },
  { codigo: '4.2.01.002', nombre: 'Diferencias de Cambio Favorables', tipo: 'ingreso', naturaleza: 'acreedora', nivel: 4, codigoPadre: '4.2.01', esDetalle: true },

  { codigo: '4.2.02', nombre: 'Otros Ingresos No Operacionales', tipo: 'ingreso', naturaleza: 'acreedora', nivel: 3, codigoPadre: '4.2', esDetalle: false },
  { codigo: '4.2.02.001', nombre: 'Utilidad en Venta de Activos', tipo: 'ingreso', naturaleza: 'acreedora', nivel: 4, codigoPadre: '4.2.02', esDetalle: true },
  { codigo: '4.2.02.002', nombre: 'Arriendos Ganados', tipo: 'ingreso', naturaleza: 'acreedora', nivel: 4, codigoPadre: '4.2.02', esDetalle: true },

  // ══════════════════════════════════════════════════════
  // 5. COSTOS Y GASTOS
  // ══════════════════════════════════════════════════════
  { codigo: '5', nombre: 'Costos y Gastos', tipo: 'gasto', naturaleza: 'deudora', nivel: 1, codigoPadre: null, esDetalle: false },

  // 5.1 Costo de Ventas
  { codigo: '5.1', nombre: 'Costo de Ventas', tipo: 'gasto', naturaleza: 'deudora', nivel: 2, codigoPadre: '5', esDetalle: false },
  { codigo: '5.1.01', nombre: 'Costo Directo', tipo: 'gasto', naturaleza: 'deudora', nivel: 3, codigoPadre: '5.1', esDetalle: false },
  { codigo: '5.1.01.001', nombre: 'Costo de Mercaderías Vendidas', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.1.01', esDetalle: true },
  { codigo: '5.1.01.002', nombre: 'Costo de Materias Primas', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.1.01', esDetalle: true },
  { codigo: '5.1.01.003', nombre: 'Mano de Obra Directa', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.1.01', esDetalle: true },

  // 5.2 Gastos de Administración y Ventas
  { codigo: '5.2', nombre: 'Gastos de Administración y Ventas', tipo: 'gasto', naturaleza: 'deudora', nivel: 2, codigoPadre: '5', esDetalle: false },

  { codigo: '5.2.01', nombre: 'Remuneraciones', tipo: 'gasto', naturaleza: 'deudora', nivel: 3, codigoPadre: '5.2', esDetalle: false },
  { codigo: '5.2.01.001', nombre: 'Sueldos y Salarios', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.2.01', esDetalle: true },
  { codigo: '5.2.01.002', nombre: 'Gratificaciones', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.2.01', esDetalle: true },
  { codigo: '5.2.01.003', nombre: 'Cotizaciones Previsionales', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.2.01', esDetalle: true },
  { codigo: '5.2.01.004', nombre: 'Horas Extraordinarias', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.2.01', esDetalle: true },

  { codigo: '5.2.02', nombre: 'Servicios Básicos', tipo: 'gasto', naturaleza: 'deudora', nivel: 3, codigoPadre: '5.2', esDetalle: false },
  { codigo: '5.2.02.001', nombre: 'Electricidad', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.2.02', esDetalle: true },
  { codigo: '5.2.02.002', nombre: 'Agua', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.2.02', esDetalle: true },
  { codigo: '5.2.02.003', nombre: 'Gas', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.2.02', esDetalle: true },
  { codigo: '5.2.02.004', nombre: 'Telecomunicaciones', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.2.02', esDetalle: true },

  { codigo: '5.2.03', nombre: 'Arrendamientos', tipo: 'gasto', naturaleza: 'deudora', nivel: 3, codigoPadre: '5.2', esDetalle: false },
  { codigo: '5.2.03.001', nombre: 'Arriendo de Oficinas', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.2.03', esDetalle: true },
  { codigo: '5.2.03.002', nombre: 'Arriendo de Bodegas', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.2.03', esDetalle: true },

  { codigo: '5.2.04', nombre: 'Gastos de Marketing y Ventas', tipo: 'gasto', naturaleza: 'deudora', nivel: 3, codigoPadre: '5.2', esDetalle: false },
  { codigo: '5.2.04.001', nombre: 'Publicidad y Propaganda', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.2.04', esDetalle: true },
  { codigo: '5.2.04.002', nombre: 'Gastos de Representación', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.2.04', esDetalle: true },

  { codigo: '5.2.05', nombre: 'Depreciaciones', tipo: 'gasto', naturaleza: 'deudora', nivel: 3, codigoPadre: '5.2', esDetalle: false },
  { codigo: '5.2.05.001', nombre: 'Depreciación del Ejercicio', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.2.05', esDetalle: true },

  { codigo: '5.2.06', nombre: 'Gastos Varios', tipo: 'gasto', naturaleza: 'deudora', nivel: 3, codigoPadre: '5.2', esDetalle: false },
  { codigo: '5.2.06.001', nombre: 'Materiales de Oficina', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.2.06', esDetalle: true },
  { codigo: '5.2.06.002', nombre: 'Gastos de Viaje', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.2.06', esDetalle: true },
  { codigo: '5.2.06.003', nombre: 'Seguros', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.2.06', esDetalle: true },

  // 5.3 Gastos Financieros
  { codigo: '5.3', nombre: 'Gastos Financieros', tipo: 'gasto', naturaleza: 'deudora', nivel: 2, codigoPadre: '5', esDetalle: false },
  { codigo: '5.3.01', nombre: 'Intereses y Comisiones', tipo: 'gasto', naturaleza: 'deudora', nivel: 3, codigoPadre: '5.3', esDetalle: false },
  { codigo: '5.3.01.001', nombre: 'Intereses Bancarios', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.3.01', esDetalle: true },
  { codigo: '5.3.01.002', nombre: 'Comisiones Bancarias', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.3.01', esDetalle: true },
  { codigo: '5.3.01.003', nombre: 'Diferencias de Cambio Desfavorables', tipo: 'gasto', naturaleza: 'deudora', nivel: 4, codigoPadre: '5.3.01', esDetalle: true },
];

export class SeedPlanCuentasSII {
  /** @param {import('../../domain/contabilidad/ICuentaRepository.js').ICuentaRepository} cuentaRepo */
  constructor(cuentaRepo) {
    this.cuentaRepo = cuentaRepo;
  }

  /**
   * Siembra el plan de cuentas SII Chile.
   * Idempotente: usa findOrCreate para no duplicar cuentas existentes.
   * @returns {Promise<{ creadas: number, existentes: number }>}
   */
  async ejecutar() {
    const cuentas = PLAN_CUENTAS_SII.map((data) => new CuentaContable(data));
    await this.cuentaRepo.guardarVarias(cuentas);

    // Contar cuántas ya existían vs cuántas son nuevas
    const existentes = await this.cuentaRepo.listar();
    const codigosNuevos = new Set(PLAN_CUENTAS_SII.map((c) => c.codigo));
    const creadasEsteSeed = existentes.filter((c) => codigosNuevos.has(c.codigo)).length;

    return { creadas: creadasEsteSeed, existentes: existentes.length };
  }
}
