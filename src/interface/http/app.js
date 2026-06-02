import express from 'express';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Routers
import authRouter from './auth/authRouter.js';
import facturacionRouter from './facturacion/facturacionRouter.js';
import boletasRouter from './boletas/boletasRouter.js';
import contabilidadRouter from './contabilidad/contabilidadRouter.js';
import proyectosRouter from './proyectos/proyectosRouter.js';
import clientesRouter from './clientes/clientesRouter.js';
import rrhhRouter from './rrhh/rrhhRouter.js';
import gastosRouter from './gastos/gastosRouter.js';
import inventarioRouter from './inventario/inventarioRouter.js';
import proveedoresRouter from './gastos/proveedoresRouter.js';
import ordenesCompraRouter from './gastos/ordenesCompraRouter.js';
import usuariosRouter from './usuarios/usuariosRouter.js';
import adminRouter from './admin/adminRouter.js';
import bancoRouter from './banco/bancoRouter.js';
import integracionesRouter from './integraciones/integracionesRouter.js';
import documentosRouter from './documentos/documentosRouter.js';
import dashboardRouter from './dashboardRouter.js';
import apiRouter from './api/v1/apiRouter.js';

// Middleware / Utils
import { requireAuth } from './middleware/authMiddleware.js';
import { perfil, formularioCambiarPassword, cambiarPassword } from './usuarios/UsuariosController.js';
import { SequelizeNotificacionRepository } from '../../infrastructure/repositories/SequelizeNotificacionRepository.js';
import { initializeAccountingSubscribers } from '../../infrastructure/events/AccountingSubscribers.js';
import { initializeBillingSubscribers } from '../../infrastructure/events/BillingSubscribers.js';
import { initializeInventorySubscribers } from '../../infrastructure/events/InventorySubscribers.js';
import { initializeExpenseSubscribers } from '../../infrastructure/events/ExpenseSubscribers.js';
import { initializeProjectSubscribers } from '../../infrastructure/events/ProjectSubscribers.js';
import { initializeNotificationSubscribers } from '../../infrastructure/events/NotificationSubscribers.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();

// Inicialización de arquitectura orientada a eventos
initializeAccountingSubscribers();
initializeBillingSubscribers();
initializeInventorySubscribers();
initializeExpenseSubscribers();
initializeProjectSubscribers();
initializeNotificationSubscribers();

// Configuración de aplicación
app.set('trust proxy', 1);
app.set('view engine', 'ejs');
app.set('views', join(__dirname, '../views'));

// Middleware global
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(join(__dirname, '../../../public')));

// Seguridad HTTP
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

// Ayudante de navegación
export function resolveActiveNavigation(pathname) {
  if (pathname === '/dashboard') return { activeSection: 'dashboard', activeSubsection: null };
  if (pathname.startsWith('/clientes/cotizaciones')) return { activeSection: 'cotizaciones', activeSubsection: null };
  if (pathname.startsWith('/clientes')) return { activeSection: 'clientes', activeSubsection: null };
  if (pathname.startsWith('/facturacion')) return { activeSection: 'facturacion', activeSubsection: null };
  if (pathname.startsWith('/boletas')) return { activeSection: 'boletas', activeSubsection: null };
  if (pathname.startsWith('/proveedores')) return { activeSection: 'proveedores', activeSubsection: null };
  if (pathname.startsWith('/ordenes-compra')) return { activeSection: 'ordenes-compra', activeSubsection: null };
  if (pathname.startsWith('/gastos')) return { activeSection: 'gastos', activeSubsection: null };
  if (pathname.startsWith('/inventario')) return { activeSection: 'inventario', activeSubsection: null };
  if (pathname.startsWith('/proyectos')) return { activeSection: 'proyectos', activeSubsection: null };
  if (pathname.startsWith('/rrhh/admin/afp')) return { activeSection: 'rrhh-config', activeSubsection: 'afp' };
  if (pathname.startsWith('/rrhh/admin/isapres')) return { activeSection: 'rrhh-config', activeSubsection: 'isapres' };
  if (pathname.startsWith('/rrhh/asistencia')) return { activeSection: 'rrhh-asistencia', activeSubsection: null };
  if (pathname.startsWith('/rrhh/liquidaciones')) return { activeSection: 'rrhh-liquidaciones', activeSubsection: null };
  if (pathname.startsWith('/rrhh')) return { activeSection: 'rrhh', activeSubsection: null };
  if (pathname.startsWith('/banco')) return { activeSection: 'banco', activeSubsection: null };
  if (pathname.startsWith('/contabilidad/cierre')) return { activeSection: 'contabilidad-cierre', activeSubsection: null };
  if (pathname.startsWith('/contabilidad/activos-fijos')) return { activeSection: 'contabilidad-activos-fijos', activeSubsection: null };
  if (pathname.startsWith('/contabilidad/libro-diario') || pathname.startsWith('/contabilidad/asientos')) {
    return { activeSection: 'contabilidad-asientos', activeSubsection: null };
  }
  if (pathname.startsWith('/contabilidad')) return { activeSection: 'contabilidad', activeSubsection: null };
  if (pathname.startsWith('/admin/usuarios')) return { activeSection: 'admin-usuarios', activeSubsection: null };
  if (pathname.startsWith('/usuarios')) return { activeSection: 'usuarios', activeSubsection: null };
  if (pathname.startsWith('/admin/roles')) return { activeSection: 'admin-roles', activeSubsection: null };
  if (pathname.startsWith('/admin/plantillas')) return { activeSection: 'admin-plantillas', activeSubsection: null };
  if (pathname.startsWith('/admin/configuracion')) return { activeSection: 'admin-configuracion', activeSubsection: null };
  if (pathname.startsWith('/admin/empresa')) return { activeSection: 'admin-empresa', activeSubsection: null };
  if (pathname.startsWith('/integraciones')) return { activeSection: 'integraciones', activeSubsection: null };
  if (pathname.startsWith('/documentos')) return { activeSection: 'documentos', activeSubsection: null };
  return { activeSection: null, activeSubsection: null };
}

app.use(async (req, res, next) => {
  res.locals.usuario = null;
  res.locals.breadcrumb = [];
  res.locals.formatCurrency = (value) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0,
    }).format(value || 0);
  };
  res.locals.formatDate = (date) => {
    if (!date) return '—';
    // Manejar fechas ISO o objetos Date
    const d = typeof date === 'string' && !date.includes('T') ? new Date(date + 'T12:00:00') : new Date(date);
    return d.toLocaleDateString('es-CL');
  };
  const { activeSection, activeSubsection } = resolveActiveNavigation(req.path);
  res.locals.activeSection = activeSection;
  res.locals.activeSubsection = activeSubsection;

  const token = req.cookies?.token || (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : null);
  if (token) {
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      res.locals.usuario = payload;
    } catch (err) { }
  }

  // Estado de notificaciones
  res.locals.notificacionesState = { recientes: [], contar: 0 };
  if (res.locals.usuario) {
    try {
      const repo = new SequelizeNotificacionRepository();
      const [recientes, contar] = await Promise.all([
        repo.listarRecientes(res.locals.usuario.id),
        repo.contarNoLeidas(res.locals.usuario.id)
      ]);
      res.locals.notificacionesState = { recientes, contar };
    } catch (err) {
      console.error('[Middleware Notificaciones] Error:', err.message);
    }
  }

  next();
});

// Rutas
app.use(authRouter);
app.get('/', (_req, res) => res.redirect('/dashboard'));
app.use(dashboardRouter);
app.use('/api/v1', apiRouter);

// Rutas protegidas
app.use('/facturacion', requireAuth, facturacionRouter);
app.use('/boletas', requireAuth, boletasRouter);
app.use('/contabilidad', requireAuth, contabilidadRouter);
app.use('/proyectos', requireAuth, proyectosRouter);
app.use('/clientes', requireAuth, clientesRouter);
app.use('/rrhh', requireAuth, rrhhRouter);
app.use('/gastos', requireAuth, gastosRouter);
app.use('/inventario', requireAuth, inventarioRouter);
app.use('/proveedores', requireAuth, proveedoresRouter);
app.use('/ordenes-compra', requireAuth, ordenesCompraRouter);
app.use('/usuarios', requireAuth, usuariosRouter);
app.use('/admin', requireAuth, adminRouter);
app.use('/banco', requireAuth, bancoRouter);
app.use('/integraciones', requireAuth, integracionesRouter);
app.use('/documentos', requireAuth, documentosRouter);

// Gestión de perfil
app.get('/usuarios/perfil', requireAuth, perfil);
app.get('/usuarios/cambiar-password', requireAuth, formularioCambiarPassword);
app.post('/usuarios/cambiar-password', requireAuth, cambiarPassword);

// Notificaciones
app.post('/notificaciones/:id/leer', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const repo = new SequelizeNotificacionRepository();
    await repo.marcarComoLeida(id);
    const referer = req.get('Referer') || '/dashboard';
    res.redirect(referer);
  } catch (err) {
    console.error('[Route Notificaciones] Error:', err.message);
    res.status(500).json({ error: 'Error al marcar la notificación como leída' });
  }
});

// Rutas de error y 404
app.get('/sin-acceso', requireAuth, (_req, res) => {
  res.status(403).render('errors/sin-acceso', { title: 'Acceso denegado', breadcrumb: [{ label: 'Error', href: '#' }] });
});

app.use((_req, res) => {
  res.status(404).render('404', { title: 'Página no encontrada', breadcrumb: [] });
});

export default app;
