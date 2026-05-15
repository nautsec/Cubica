import express from 'express';
import cookieParser from 'cookie-parser';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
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
import { requireAuth, requireRol } from './middleware/authMiddleware.js';
import usuariosRouter from './usuarios/usuariosRouter.js';
import adminRouter from './admin/adminRouter.js';
import bancoRouter from './banco/bancoRouter.js';
import { SequelizeFacturaRepository } from '../../infrastructure/repositories/SequelizeFacturaRepository.js';
import { ListarFacturas } from '../../application/facturacion/ListarFacturas.js';
import { perfil, formularioCambiarPassword, cambiarPassword } from './usuarios/UsuariosController.js';
import { initializeAccountingSubscribers } from '../../infrastructure/events/AccountingSubscribers.js';
import { initializeBillingSubscribers } from '../../infrastructure/events/BillingSubscribers.js';
import { initializeBankSubscribers } from '../../infrastructure/events/BankSubscribers.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();

// Inicializar arquitectura orientada a eventos
initializeAccountingSubscribers();
initializeBillingSubscribers();
initializeBankSubscribers();

function resolveActiveNavigation(pathname) {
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
  if (pathname.startsWith('/contabilidad/activos-fijos')) return { activeSection: 'contabilidad-activos-fijos', activeSubsection: null };
  if (pathname.startsWith('/contabilidad/libro-diario') || pathname.startsWith('/contabilidad/asientos')) {
    return { activeSection: 'contabilidad-asientos', activeSubsection: null };
  }
  if (pathname.startsWith('/contabilidad')) return { activeSection: 'contabilidad', activeSubsection: null };
  if (pathname.startsWith('/usuarios')) return { activeSection: 'usuarios', activeSubsection: null };
  if (pathname.startsWith('/admin/plantillas')) return { activeSection: 'admin-plantillas', activeSubsection: null };
  if (pathname.startsWith('/admin/empresa') || pathname.startsWith('/admin/configuracion')) {
    return { activeSection: 'admin-empresa', activeSubsection: null };
  }

  return { activeSection: null, activeSubsection: null };
}

// Confiar en el proxy inverso (Nginx) para IP real y protocolo HTTPS
app.set('trust proxy', 1);

// Motor de plantillas
app.set('view engine', 'ejs');
app.set('views', join(__dirname, '../views'));

// Cabeceras de seguridad HTTP
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=()',
  );
  // HSTS solo en producción (Nginx ya termina TLS, pero lo propagamos)
  if (process.env.NODE_ENV === 'production') {
    res.setHeader(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains',
    );
  }
  next();
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(join(__dirname, '../../../public')));

// Inyectar usuario y helpers en locals para todas las vistas (después de auth)
app.use((req, res, next) => {
  res.locals.usuario = null;
  res.locals.breadcrumb = [];
  
  // Helpers de formato
  res.locals.formatCurrency = (monto) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      maximumFractionDigits: 0
    }).format(Math.round(monto || 0));
  };

  res.locals.formatDate = (fecha) => {
    if (!fecha) return '-';
    return new Date(fecha).toLocaleDateString('es-CL');
  };

  const { activeSection, activeSubsection } = resolveActiveNavigation(req.path);
  res.locals.activeSection = activeSection;
  res.locals.activeSubsection = activeSubsection;
  next();
});

const facturaRepo = new SequelizeFacturaRepository();
const listarFacturas = new ListarFacturas(facturaRepo);

// Rutas públicas (sin auth)
app.use(authRouter);
app.get('/', (_req, res) => res.redirect('/dashboard'));

// Rutas protegidas
import { ListarFacturas } from '../../application/facturacion/ListarFacturas.js';
import { ObtenerProyeccionFlujoCaja } from '../../application/contabilidad/ObtenerProyeccionFlujoCaja.js';
import { SequelizeFacturaRepository } from '../../infrastructure/repositories/SequelizeFacturaRepository.js';
import { SequelizeGastoRepository } from '../../infrastructure/repositories/SequelizeGastoRepository.js';
import { SequelizeLiquidacionRepository } from '../../infrastructure/repositories/SequelizeLiquidacionRepository.js';
// ...
app.get('/dashboard', requireAuth, async (_req, res) => {
  const facturaRepo = new SequelizeFacturaRepository();
  const gastoRepo = new SequelizeGastoRepository();
  const liqRepo = new SequelizeLiquidacionRepository();
  const listarFacturas = new ListarFacturas(facturaRepo);
  const obtenerProyeccion = new ObtenerProyeccionFlujoCaja(facturaRepo, gastoRepo, liqRepo);

  const todasFacturas = await listarFacturas.ejecutar({});
  const proyeccion = await obtenerProyeccion.ejecutar();
  
  const ahora = new Date();
  const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);

  const facturasMes = todasFacturas.filter((f) => new Date(f.fechaEmision) >= inicioMes).length;
  const montoCobrado = Math.round(
    todasFacturas
      .filter((f) => f.estado === 'pagado')
      .reduce((sum, f) => sum + f.calcularTotal(), 0),
  );
  const pendientes = todasFacturas.filter((f) => f.estado === 'pendiente').length;
  const vencidas = todasFacturas.filter((f) => f.estado === 'vencido').length;

  res.render('dashboard', {
    title: 'Dashboard',
    breadcrumb: [{ label: 'Dashboard', href: '/dashboard' }],
    metrics: { facturasMes, montoCobrado, pendientes, vencidas, proyeccion },
  });
});

// Rutas de perfil de usuario (accesibles para todos los usuarios autenticados)
app.get('/usuarios/perfil', requireAuth, perfil);
app.get('/usuarios/cambiar-password', requireAuth, formularioCambiarPassword);
app.post('/usuarios/cambiar-password', requireAuth, cambiarPassword);

// Módulos protegidos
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
app.use('/usuarios', requireAuth, requireRol('administracion'), usuariosRouter);
app.use('/admin', requireAuth, requireRol('administracion'), adminRouter);
app.use('/banco', requireAuth, bancoRouter);

// Acceso denegado (rol insuficiente)
app.get('/sin-acceso', requireAuth, (_req, res) => {
  res.status(403).render('errors/sin-acceso', {
    title: 'Acceso denegado',
    breadcrumb: [{ label: 'Error', href: '#' }],
  });
});

// 404
app.use((_req, res) => {
  res.status(404).render('404', { title: 'Página no encontrada', breadcrumb: [] });
});

export default app;
