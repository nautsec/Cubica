import { CrearCuenta } from '../../../application/contabilidad/CrearCuenta.js';
import { ListarCuentas } from '../../../application/contabilidad/ListarCuentas.js';
import { CrearAsiento, AsientoInvalidoError } from '../../../application/contabilidad/CrearAsiento.js';
import { ListarAsientos } from '../../../application/contabilidad/ListarAsientos.js';
import { ObtenerLibroMayor } from '../../../application/contabilidad/ObtenerLibroMayor.js';
import { ObtenerBalanceComprobacion } from '../../../application/contabilidad/ObtenerBalanceComprobacion.js';
import { SeedPlanCuentasSII } from '../../../application/contabilidad/SeedPlanCuentasSII.js';
import { ObtenerEstadoResultados } from '../../../application/contabilidad/ObtenerEstadoResultados.js';
import { ObtenerBalanceGeneral } from '../../../application/contabilidad/ObtenerBalanceGeneral.js';
import { ObtenerCuentasPorCobrar } from '../../../application/contabilidad/ObtenerCuentasPorCobrar.js';
import { ObtenerCuentasPorPagar } from '../../../application/contabilidad/ObtenerCuentasPorPagar.js';
import { ObtenerDeclaracionIVA } from '../../../application/contabilidad/ObtenerDeclaracionIVA.js';
import { CrearActivoFijo } from '../../../application/contabilidad/CrearActivoFijo.js';
import { ListarActivosFijos } from '../../../application/contabilidad/ListarActivosFijos.js';
import { ObtenerActivoFijo } from '../../../application/contabilidad/ObtenerActivoFijo.js';
import { RegistrarDepreciacion } from '../../../application/contabilidad/RegistrarDepreciacion.js';
import { CerrarEjercicioFiscal } from '../../../application/contabilidad/CerrarEjercicioFiscal.js';
import { SequelizeCuentaRepository } from '../../../infrastructure/repositories/SequelizeCuentaRepository.js';
import { SequelizeAsientoRepository } from '../../../infrastructure/repositories/SequelizeAsientoRepository.js';
import { SequelizeFacturaRepository } from '../../../infrastructure/repositories/SequelizeFacturaRepository.js';
import { SequelizeGastoRepository } from '../../../infrastructure/repositories/SequelizeGastoRepository.js';
import { SequelizeActivoFijoRepository } from '../../../infrastructure/repositories/SequelizeActivoFijoRepository.js';
import { SequelizeEmpresaRepository } from '../../../infrastructure/repositories/SequelizeEmpresaRepository.js';
import { ObtenerEmpresa } from '../../../application/admin/ObtenerEmpresa.js';
import { ExportService } from '../../../infrastructure/services/ExportService.js';

const cuentaRepo = new SequelizeCuentaRepository();
const asientoRepo = new SequelizeAsientoRepository();
const facturaRepo = new SequelizeFacturaRepository();
const gastoRepo = new SequelizeGastoRepository();
const activoRepo = new SequelizeActivoFijoRepository();
const empresaRepo = new SequelizeEmpresaRepository();

const listarCuentas = new ListarCuentas(cuentaRepo);
const crearCuenta = new CrearCuenta(cuentaRepo);
const crearAsiento = new CrearAsiento(asientoRepo, cuentaRepo);
const listarAsientos = new ListarAsientos(asientoRepo);
const obtenerLibroMayor = new ObtenerLibroMayor(cuentaRepo, asientoRepo);
const obtenerBalanceComprobacion = new ObtenerBalanceComprobacion(cuentaRepo, asientoRepo);
const seedPlanCuentas = new SeedPlanCuentasSII(cuentaRepo);
const obtenerEstadoResultados = new ObtenerEstadoResultados(cuentaRepo, asientoRepo);
const obtenerBalanceGeneral = new ObtenerBalanceGeneral(cuentaRepo, asientoRepo);
const obtenerCuentasPorCobrar = new ObtenerCuentasPorCobrar(facturaRepo);
const obtenerCuentasPorPagar = new ObtenerCuentasPorPagar(gastoRepo);
const obtenerDeclaracionIVA = new ObtenerDeclaracionIVA(facturaRepo, gastoRepo);
const crearActivoFijo = new CrearActivoFijo(activoRepo);
const listarActivosFijos = new ListarActivosFijos(activoRepo);
const obtenerActivoFijo = new ObtenerActivoFijo(activoRepo);
const registrarDepreciacion = new RegistrarDepreciacion(activoRepo);
const cerrarEjercicioFiscal = new CerrarEjercicioFiscal(asientoRepo, cuentaRepo);
const obtenerEmpresa = new ObtenerEmpresa(empresaRepo);

const EXTRA_CSS = ['/css/contabilidad.css'];

const BREADCRUMB_BASE = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Contabilidad', href: '/contabilidad' },
];

// ── Plan de Cuentas ──────────────────────────────────────────────────────────

export const planCuentas = async (req, res) => {
  const cuentas = await listarCuentas.ejecutar();
  res.render('contabilidad/plan-cuentas', {
    title: 'Plan de Cuentas',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Plan de Cuentas', href: '/contabilidad/cuentas' }],
    extraCss: EXTRA_CSS,
    cuentas,
    query: req.query,
  });
};

export const formularioCrearCuenta = async (_req, res) => {
  const cuentasGrupo = await listarCuentas.ejecutar({ soloDetalle: false });
  const grupos = cuentasGrupo.filter((c) => !c.esDetalle);
  res.render('contabilidad/crear-cuenta', {
    title: 'Nueva Cuenta Contable',
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Plan de Cuentas', href: '/contabilidad/cuentas' },
      { label: 'Nueva Cuenta', href: '/contabilidad/cuentas/nueva' },
    ],
    extraCss: EXTRA_CSS,
    grupos,
    errores: [],
  });
};

export const crearCuentaHandler = async (req, res) => {
  try {
    await crearCuenta.ejecutar(req.body);
    res.redirect('/contabilidad/cuentas');
  } catch (err) {
    const cuentasGrupo = await listarCuentas.ejecutar();
    const grupos = cuentasGrupo.filter((c) => !c.esDetalle);
    res.render('contabilidad/crear-cuenta', {
      title: 'Nueva Cuenta Contable',
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: 'Plan de Cuentas', href: '/contabilidad/cuentas' },
        { label: 'Nueva Cuenta', href: '/contabilidad/cuentas/nueva' },
      ],
      extraCss: EXTRA_CSS,
      grupos,
      errores: [err.message],
    });
  }
};

// ── Libro Diario (Asientos) ──────────────────────────────────────────────────

export const libroDiario = async (req, res) => {
  const { mes, anio, estado } = req.query;

  const mesActual = mes ? parseInt(mes) : new Date().getMonth() + 1;
  const anioActual = anio ? parseInt(anio) : new Date().getFullYear();

  const asientos = await listarAsientos.ejecutar({ 
    mes: mesActual, 
    anio: anioActual, 
    estado 
  });

  const totales = asientos.reduce((acc, a) => {
    acc.debe += a.totalDebe;
    acc.haber += a.totalHaber;
    return acc;
  }, { debe: 0, haber: 0 });

  const resumen = {
    total: asientos.length,
    confirmados: asientos.filter(a => a.estado === 'confirmado').length,
    borradores: asientos.filter(a => a.estado === 'borrador').length,
    totalDebe: totales.debe,
    totalHaber: totales.haber
  };

  res.render('contabilidad/libro-diario', {
    title: 'Libro Diario',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Libro Diario', href: '/contabilidad/libro-diario' }],
    extraCss: EXTRA_CSS,
    asientos,
    resumen,
    filtros: {
      mes: mesActual,
      anio: anioActual,
      estado: estado ?? ''
    },
    queryStr: new URLSearchParams(req.query).toString()
  });
};

export const exportarLibroDiarioExcel = async (req, res) => {
  const { mes, anio, estado } = req.query;
  const mesActual = mes ? parseInt(mes) : new Date().getMonth() + 1;
  const anioActual = anio ? parseInt(anio) : new Date().getFullYear();

  const asientos = await listarAsientos.ejecutar({ 
    mes: mesActual, 
    anio: anioActual, 
    estado 
  });

  const data = {
    asientos,
    filtros: { mes: mesActual, anio: anioActual, estado },
    fechaExport: new Date().toLocaleDateString('es-CL')
  };

  await ExportService.toExcel(res, data, 'libro-diario', `libro_diario_${mesActual}_${anioActual}`);
};

export const exportarLibroDiarioPdf = async (req, res) => {
  const { mes, anio, estado } = req.query;
  const mesActual = mes ? parseInt(mes) : new Date().getMonth() + 1;
  const anioActual = anio ? parseInt(anio) : new Date().getFullYear();

  const asientos = await listarAsientos.ejecutar({ 
    mes: mesActual, 
    anio: anioActual, 
    estado 
  });

  const totales = asientos.reduce((acc, a) => {
    acc.debe += a.totalDebe;
    acc.haber += a.totalHaber;
    return acc;
  }, { debe: 0, haber: 0 });

  const resumen = {
    total: asientos.length,
    confirmados: asientos.filter(a => a.estado === 'confirmado').length,
    borradores: asientos.filter(a => a.estado === 'borrador').length,
    totalDebe: totales.debe,
    totalHaber: totales.haber
  };

  const empresa = await obtenerEmpresa.ejecutar();

  const html = await new Promise((resolve, reject) => {
    res.render('contabilidad/libro-diario', {
      title: 'Libro Diario',
      asientos,
      resumen,
      empresa,
      filtros: { mes: mesActual, anio: anioActual, estado: estado ?? '' },
      isPrint: true,
      layout: false
    }, (err, html) => {
      if (err) reject(err);
      else resolve(html);
    });
  });

  await ExportService.toPdf(res, html, `libro_diario_${mesActual}_${anioActual}`);
};

export const formularioCrearAsiento = async (_req, res) => {
  const cuentas = await listarCuentas.ejecutar({ soloDetalle: true });
  const hoy = new Date().toISOString().slice(0, 10);
  const periodoActual = hoy.slice(0, 7);
  res.render('contabilidad/crear-asiento', {
    title: 'Nuevo Asiento',
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Libro Diario', href: '/contabilidad/libro-diario' },
      { label: 'Nuevo Asiento', href: '/contabilidad/asientos/nuevo' },
    ],
    extraCss: EXTRA_CSS,
    cuentas,
    hoy,
    periodoActual,
    errores: [],
  });
};

export const crearAsientoHandler = async (req, res) => {
  const { fecha, concepto, periodo, tipo, confirmar } = req.body;
  const lineasRaw = req.body.lineas ?? {};

  const lineas = Object.values(lineasRaw).map((l) => ({
    cuentaId: Number(l.cuentaId),
    debe: Math.trunc(Number(l.debe) || 0),
    haber: Math.trunc(Number(l.haber) || 0),
  }));

  try {
    await crearAsiento.ejecutar({ fecha, concepto, periodo, tipo, lineas, confirmar: confirmar === 'true' });
    res.redirect('/contabilidad/libro-diario');
  } catch (err) {
    const cuentas = await listarCuentas.ejecutar({ soloDetalle: true });
    const hoy = new Date().toISOString().slice(0, 10);
    const periodoActual = hoy.slice(0, 7);
    const status = err instanceof AsientoInvalidoError ? 422 : 500;
    res.status(status).render('contabilidad/crear-asiento', {
      title: 'Nuevo Asiento',
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: 'Libro Diario', href: '/contabilidad/libro-diario' },
        { label: 'Nuevo Asiento', href: '/contabilidad/asientos/nuevo' },
      ],
      extraCss: EXTRA_CSS,
      cuentas,
      hoy,
      periodoActual,
      errores: [err.message],
    });
  }
};

// ── Libro Mayor ──────────────────────────────────────────────────────────────

export const libroMayor = async (req, res) => {
  const { cuentaId, fechaInicio, fechaFin } = req.query;
  const cuentas = await listarCuentas.ejecutar({ soloDetalle: true });
  let resultado = null;

  if (cuentaId) {
    try {
      resultado = await obtenerLibroMayor.ejecutar({ cuentaId, fechaInicio, fechaFin });
    } catch (_err) {
      resultado = null;
    }
  }

  res.render('contabilidad/libro-mayor', {
    title: 'Libro Mayor',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Libro Mayor', href: '/contabilidad/libro-mayor' }],
    extraCss: EXTRA_CSS,
    cuentas,
    resultado,
    cuentaIdSeleccionada: cuentaId ?? '',
    fechaInicio: fechaInicio ?? '',
    fechaFin: fechaFin ?? '',
  });
};

// ── Balance de Comprobación ──────────────────────────────────────────────────

export const balanceComprobacion = async (_req, res) => {
  const balance = await obtenerBalanceComprobacion.ejecutar();
  res.render('contabilidad/balance-comprobacion', {
    title: 'Balance de Comprobación',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Balance de Comprobación', href: '/contabilidad/balance' }],
    extraCss: EXTRA_CSS,
    balance,
  });
};

export const exportarBalanceExcel = async (_req, res) => {
  const balance = await obtenerBalanceComprobacion.ejecutar();
  const data = {
    balance,
    fechaExport: new Date().toLocaleDateString('es-CL')
  };
  await ExportService.toExcel(res, data, 'balance', `balance_comprobacion`);
};

export const exportarBalancePdf = async (_req, res) => {
  const balance = await obtenerBalanceComprobacion.ejecutar();
  const empresa = await obtenerEmpresa.ejecutar();

  const html = await new Promise((resolve, reject) => {
    res.render('contabilidad/balance-comprobacion', {
      title: 'Balance de Comprobación',
      balance,
      empresa,
      isPrint: true,
      layout: false
    }, (err, html) => {
      if (err) reject(err);
      else resolve(html);
    });
  });

  await ExportService.toPdf(res, html, `balance_comprobacion`);
};

// ── Seed Plan de Cuentas SII ─────────────────────────────────────────────────

export const seedHandler = async (_req, res) => {
  try {
    const resultado = await seedPlanCuentas.ejecutar();
    res.redirect(`/contabilidad/cuentas?seeded=${resultado.creadas}&total=${resultado.existentes}`);
  } catch (err) {
    res.redirect(`/contabilidad/cuentas?seedError=${encodeURIComponent(err.message)}`);
  }
};

// ── Estado de Resultados ─────────────────────────────────────────────────────

export const estadoResultados = async (req, res) => {
  const { periodo } = req.query;
  const resultado = await obtenerEstadoResultados.ejecutar({ periodo });
  res.render('contabilidad/estado-resultados', {
    title: 'Estado de Resultados',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Estado de Resultados', href: '/contabilidad/estado-resultados' }],
    extraCss: EXTRA_CSS,
    resultado,
    filtroPeriodo: periodo ?? '',
  });
};

// ── Balance General ──────────────────────────────────────────────────────────

export const balanceGeneral = async (_req, res) => {
  const balance = await obtenerBalanceGeneral.ejecutar();
  res.render('contabilidad/balance-general', {
    title: 'Balance General',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Balance General', href: '/contabilidad/balance-general' }],
    extraCss: EXTRA_CSS,
    balance,
  });
};

// ── Cuentas por Cobrar ───────────────────────────────────────────────────────

export const cuentasPorCobrar = async (_req, res) => {
  const cxc = await obtenerCuentasPorCobrar.ejecutar();
  res.render('contabilidad/cuentas-por-cobrar', {
    title: 'Cuentas por Cobrar',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Cuentas por Cobrar', href: '/contabilidad/cuentas-por-cobrar' }],
    extraCss: EXTRA_CSS,
    cxc,
  });
};

// ── Cuentas por Pagar ────────────────────────────────────────────────────────

export const cuentasPorPagar = async (_req, res) => {
  const cxp = await obtenerCuentasPorPagar.ejecutar();
  res.render('contabilidad/cuentas-por-pagar', {
    title: 'Cuentas por Pagar',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Cuentas por Pagar', href: '/contabilidad/cuentas-por-pagar' }],
    extraCss: EXTRA_CSS,
    cxp,
  });
};

// ── Declaración IVA (F29) ────────────────────────────────────────────────────

export const declaracionIVA = async (req, res) => {
  const hoy = new Date();
  const periodoActual = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;
  const periodo = req.query.periodo ?? periodoActual;
  let declaracion = null;
  let errores = [];

  try {
    declaracion = await obtenerDeclaracionIVA.ejecutar({ periodo });
  } catch (err) {
    errores = [err.message];
  }

  res.render('contabilidad/declaracion-iva', {
    title: 'Declaración IVA — F29',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Declaración IVA (F29)', href: '/contabilidad/declaracion-iva' }],
    extraCss: EXTRA_CSS,
    declaracion,
    filtroPeriodo: periodo,
    errores,
  });
};

// ── Activos Fijos ────────────────────────────────────────────────────────────

export const activosFijos = async (_req, res) => {
  const activos = await listarActivosFijos.ejecutar();
  res.render('contabilidad/activos-fijos', {
    title: 'Activos Fijos',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Activos Fijos', href: '/contabilidad/activos-fijos' }],
    extraCss: EXTRA_CSS,
    activos,
  });
};

export const formularioCrearActivoFijo = (_req, res) => {
  const hoy = new Date().toISOString().slice(0, 10);
  res.render('contabilidad/crear-activo-fijo', {
    title: 'Nuevo Activo Fijo',
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Activos Fijos', href: '/contabilidad/activos-fijos' },
      { label: 'Nuevo Activo', href: '/contabilidad/activos-fijos/nuevo' },
    ],
    extraCss: EXTRA_CSS,
    hoy,
    errores: [],
  });
};

export const crearActivoFijoHandler = async (req, res) => {
  try {
    await crearActivoFijo.ejecutar(req.body);
    res.redirect('/contabilidad/activos-fijos');
  } catch (err) {
    const hoy = new Date().toISOString().slice(0, 10);
    res.render('contabilidad/crear-activo-fijo', {
      title: 'Nuevo Activo Fijo',
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: 'Activos Fijos', href: '/contabilidad/activos-fijos' },
        { label: 'Nuevo Activo', href: '/contabilidad/activos-fijos/nuevo' },
      ],
      extraCss: EXTRA_CSS,
      hoy,
      errores: [err.message],
    });
  }
};

export const detalleActivoFijo = async (req, res) => {
  try {
    const { activo, depreciaciones } = await obtenerActivoFijo.ejecutar({ id: req.params.id });
    const hoy = new Date();
    const periodoActual = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;
    res.render('contabilidad/detalle-activo-fijo', {
      title: activo.nombre,
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: 'Activos Fijos', href: '/contabilidad/activos-fijos' },
        { label: activo.nombre, href: `/contabilidad/activos-fijos/${activo.id}` },
      ],
      extraCss: EXTRA_CSS,
      activo,
      depreciaciones,
      periodoActual,
      errores: [],
    });
  } catch (err) {
    res.redirect('/contabilidad/activos-fijos');
  }
};

export const registrarDepreciacionHandler = async (req, res) => {
  const { id } = req.params;
  const { periodo } = req.body;
  try {
    await registrarDepreciacion.ejecutar({ activoId: id, periodo });
    res.redirect(`/contabilidad/activos-fijos/${id}`);
  } catch (err) {
    const { activo, depreciaciones } = await obtenerActivoFijo.ejecutar({ id });
    const hoy = new Date();
    const periodoActual = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;
    res.render('contabilidad/detalle-activo-fijo', {
      title: activo.nombre,
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: 'Activos Fijos', href: '/contabilidad/activos-fijos' },
        { label: activo.nombre, href: `/contabilidad/activos-fijos/${activo.id}` },
      ],
      extraCss: EXTRA_CSS,
      activo,
      depreciaciones,
      periodoActual,
      errores: [err.message],
    });
  }
};

// ── Cierre de Ejercicio ──────────────────────────────────────────────────────

export const formularioCierre = async (req, res) => {
  const anio = req.query.anio ? parseInt(req.query.anio) : new Date().getFullYear();
  let resultado = null;
  let errores = [];

  try {
    // Intentamos obtener un preview del estado de resultados para ese año
    resultado = await obtenerEstadoResultados.ejecutar({ periodo: anio.toString() });
  } catch (err) {
    errores.push(err.message);
  }

  res.render('contabilidad/cierre-ejercicio', {
    title: 'Cierre de Ejercicio',
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Cierre de Ejercicio', href: '/contabilidad/cierre' },
    ],
    extraCss: EXTRA_CSS,
    anio,
    resultado,
    errores,
    query: req.query,
  });
};

export const ejecutarCierre = async (req, res) => {
  const { anio } = req.body;
  try {
    await cerrarEjercicioFiscal.ejecutar({ anio: parseInt(anio) });
    res.redirect('/contabilidad/libro-diario?ok=cierre_exitoso');
  } catch (err) {
    let resultado = null;
    const errores = [err.message];
    try {
      resultado = await obtenerEstadoResultados.ejecutar({ periodo: anio.toString() });
    } catch (_e) {
      // Ignorar error de preview si ya falló el cierre
    }

    res.render('contabilidad/cierre-ejercicio', {
      title: 'Cierre de Ejercicio',
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: 'Cierre de Ejercicio', href: '/contabilidad/cierre' },
      ],
      extraCss: EXTRA_CSS,
      anio: parseInt(anio),
      resultado,
      errores,
      query: {},
    });
  }
};
