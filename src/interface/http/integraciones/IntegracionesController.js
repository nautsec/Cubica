import { CrearIntegracion } from '../../../application/integraciones/CrearIntegracion.js';
import { ListarIntegraciones } from '../../../application/integraciones/ListarIntegraciones.js';
import { RevocarIntegracion } from '../../../application/integraciones/RevocarIntegracion.js';
import { RegenerarApiKey } from '../../../application/integraciones/RegenerarApiKey.js';
import { EliminarIntegracion } from '../../../application/integraciones/EliminarIntegracion.js';
import { SequelizeIntegracionRepository } from '../../../infrastructure/repositories/SequelizeIntegracionRepository.js';
import { PERMISOS_API } from '../../../domain/integraciones/Integracion.js';

const integracionRepo = new SequelizeIntegracionRepository();
const crearIntegracion = new CrearIntegracion(integracionRepo);
const listarIntegraciones = new ListarIntegraciones(integracionRepo);
const revocarIntegracion = new RevocarIntegracion(integracionRepo);
const regenerarApiKey = new RegenerarApiKey(integracionRepo);
const eliminarIntegracion = new EliminarIntegracion(integracionRepo);

const BREADCRUMB_BASE = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Integraciones', href: '/integraciones' },
];

// ── Lista ─────────────────────────────────────────────────────────────────────
export const lista = async (_req, res) => {
  const integraciones = await listarIntegraciones.ejecutar();
  
  const resumen = {
    total: integraciones.length,
    activas: integraciones.filter(i => i.activo).length,
    revocadas: integraciones.filter(i => !i.activo).length,
    totalPermisos: integraciones.reduce((sum, i) => sum + (i.permisos?.length || 0), 0)
  };

  res.render('integraciones/lista', {
    title: 'Integraciones API',
    breadcrumb: BREADCRUMB_BASE,
    integraciones,
    resumen,
    permisosDisponibles: PERMISOS_API,
    apiKeyGenerada: null,
    errores: [],
    exito: null,
  });
};

// ── Crear ─────────────────────────────────────────────────────────────────────
export const crear = async (req, res) => {
  const { nombre, descripcion } = req.body;
  const permisos = Array.isArray(req.body.permisos)
    ? req.body.permisos
    : req.body.permisos
      ? [req.body.permisos]
      : [];

  try {
    const { integracion, apiKey } = await crearIntegracion.ejecutar({
      nombre,
      descripcion,
      permisos,
      creadoPor: res.locals.usuario?.id ?? null,
    });

    const integraciones = await listarIntegraciones.ejecutar();
    return res.render('integraciones/lista', {
      title: 'Integraciones API',
      breadcrumb: BREADCRUMB_BASE,
      integraciones,
      permisosDisponibles: PERMISOS_API,
      apiKeyGenerada: { integracion, apiKey },
      errores: [],
      exito: `Integración "${integracion.nombre}" creada correctamente.`,
    });
  } catch (err) {
    const integraciones = await listarIntegraciones.ejecutar();
    return res.render('integraciones/lista', {
      title: 'Integraciones API',
      breadcrumb: BREADCRUMB_BASE,
      integraciones,
      permisosDisponibles: PERMISOS_API,
      apiKeyGenerada: null,
      errores: [err.message],
      exito: null,
    });
  }
};

// ── Revocar ───────────────────────────────────────────────────────────────────
export const revocar = async (req, res) => {
  try {
    await revocarIntegracion.ejecutar(Number(req.params.id));
    return res.redirect('/integraciones?exito=revocada');
  } catch {
    return res.redirect('/integraciones?error=no-encontrada');
  }
};

// ── Regenerar API Key ─────────────────────────────────────────────────────────
export const regenerar = async (req, res) => {
  try {
    const { integracion, apiKey } = await regenerarApiKey.ejecutar(Number(req.params.id));
    const integraciones = await listarIntegraciones.ejecutar();
    return res.render('integraciones/lista', {
      title: 'Integraciones API',
      breadcrumb: BREADCRUMB_BASE,
      integraciones,
      permisosDisponibles: PERMISOS_API,
      apiKeyGenerada: { integracion, apiKey },
      errores: [],
      exito: `API Key de "${integracion.nombre}" regenerada. Guárdala, no se mostrará de nuevo.`,
    });
  } catch (err) {
    return res.redirect(`/integraciones?error=${encodeURIComponent(err.message)}`);
  }
};

// ── Eliminar ──────────────────────────────────────────────────────────────────
export const eliminar = async (req, res) => {
  try {
    await eliminarIntegracion.ejecutar(Number(req.params.id));
    return res.redirect('/integraciones?exito=eliminada');
  } catch (err) {
    console.error('[integraciones/eliminar]', err.message);
    return res.redirect(`/integraciones?error=${encodeURIComponent(err.message)}`);
  }
};
