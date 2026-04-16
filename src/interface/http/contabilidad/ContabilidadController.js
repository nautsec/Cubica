import { CrearCuenta } from '../../../application/contabilidad/CrearCuenta.js';
import { ListarCuentas } from '../../../application/contabilidad/ListarCuentas.js';
import { CrearAsiento } from '../../../application/contabilidad/CrearAsiento.js';
import { ListarAsientos } from '../../../application/contabilidad/ListarAsientos.js';
import { ObtenerLibroMayor } from '../../../application/contabilidad/ObtenerLibroMayor.js';
import { ObtenerBalanceComprobacion } from '../../../application/contabilidad/ObtenerBalanceComprobacion.js';
import { SeedPlanCuentasSII } from '../../../application/contabilidad/SeedPlanCuentasSII.js';
import { SequelizeCuentaRepository } from '../../../infrastructure/repositories/SequelizeCuentaRepository.js';
import { SequelizeAsientoRepository } from '../../../infrastructure/repositories/SequelizeAsientoRepository.js';

const cuentaRepo = new SequelizeCuentaRepository();
const asientoRepo = new SequelizeAsientoRepository();

const listarCuentas = new ListarCuentas(cuentaRepo);
const crearCuenta = new CrearCuenta(cuentaRepo);
const crearAsiento = new CrearAsiento(asientoRepo, cuentaRepo);
const listarAsientos = new ListarAsientos(asientoRepo);
const obtenerLibroMayor = new ObtenerLibroMayor(cuentaRepo, asientoRepo);
const obtenerBalanceComprobacion = new ObtenerBalanceComprobacion(cuentaRepo, asientoRepo);
const seedPlanCuentas = new SeedPlanCuentasSII(cuentaRepo);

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
  const { periodo, estado } = req.query;
  const asientos = await listarAsientos.ejecutar({ periodo, estado });
  res.render('contabilidad/libro-diario', {
    title: 'Libro Diario',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Libro Diario', href: '/contabilidad/libro-diario' }],
    extraCss: EXTRA_CSS,
    asientos,
    filtroPeriodo: periodo ?? '',
    filtroEstado: estado ?? '',
  });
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
  const { fecha, concepto, periodo, confirmar } = req.body;
  const lineasRaw = req.body.lineas ?? {};

  const lineas = Object.values(lineasRaw).map((l) => ({
    cuentaId: Number(l.cuentaId),
    debe: Number(l.debe) || 0,
    haber: Number(l.haber) || 0,
  }));

  try {
    await crearAsiento.ejecutar({ fecha, concepto, periodo, lineas, confirmar: confirmar === 'true' });
    res.redirect('/contabilidad/libro-diario');
  } catch (err) {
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
      errores: [err.message],
    });
  }
};

// ── Libro Mayor ──────────────────────────────────────────────────────────────

export const libroMayor = async (req, res) => {
  const { cuentaId } = req.query;
  const cuentas = await listarCuentas.ejecutar({ soloDetalle: true });
  let resultado = null;

  if (cuentaId) {
    try {
      resultado = await obtenerLibroMayor.ejecutar({ cuentaId });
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

// ── Seed Plan de Cuentas SII ─────────────────────────────────────────────────

export const seedHandler = async (_req, res) => {
  try {
    const cantidad = await seedPlanCuentas.ejecutar();
    res.redirect(`/contabilidad/cuentas?seeded=${cantidad}`);
  } catch (err) {
    res.redirect(`/contabilidad/cuentas?seedError=${encodeURIComponent(err.message)}`);
  }
};
