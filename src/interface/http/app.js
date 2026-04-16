import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import facturacionRouter from './facturacion/facturacionRouter.js';
import contabilidadRouter from './contabilidad/contabilidadRouter.js';
import proyectosRouter from './proyectos/proyectosRouter.js';
import clientesRouter from './clientes/clientesRouter.js';
import rrhhRouter from './rrhh/rrhhRouter.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();

// Motor de plantillas
app.set('view engine', 'ejs');
app.set('views', join(__dirname, '../views'));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(join(__dirname, '../../../public')));

// Rutas
app.get('/', (_req, res) => res.redirect('/dashboard'));
app.get('/dashboard', (_req, res) => {
  res.render('dashboard', {
    title: 'Dashboard',
    breadcrumb: [{ label: 'Dashboard', href: '/dashboard' }],
    metrics: {
      facturasMes: 142,
      montoCobrado: 487320.5,
      pendientes: 23,
      vencidas: 7,
    },
  });
});
app.use('/facturacion', facturacionRouter);
app.use('/contabilidad', contabilidadRouter);
app.use('/proyectos', proyectosRouter);
app.use('/clientes', clientesRouter);
app.use('/rrhh', rrhhRouter);

// 404
app.use((_req, res) => {
  res.status(404).render('404', { title: 'Página no encontrada', breadcrumb: [] });
});

export default app;
