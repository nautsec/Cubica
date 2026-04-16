import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import facturacionRouter from './facturacion/facturacionRouter.js';
import contabilidadRouter from './contabilidad/contabilidadRouter.js';
import proyectosRouter from './proyectos/proyectosRouter.js';
import clientesRouter from './clientes/clientesRouter.js';
import rrhhRouter from './rrhh/rrhhRouter.js';
import gastosRouter from './gastos/gastosRouter.js';
import inventarioRouter from './inventario/inventarioRouter.js';
import { SequelizeFacturaRepository } from '../../infrastructure/repositories/SequelizeFacturaRepository.js';
import { ListarFacturas } from '../../application/facturacion/ListarFacturas.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();

// Motor de plantillas
app.set('view engine', 'ejs');
app.set('views', join(__dirname, '../views'));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(join(__dirname, '../../../public')));

const facturaRepo = new SequelizeFacturaRepository();
const listarFacturas = new ListarFacturas(facturaRepo);

// Rutas
app.get('/', (_req, res) => res.redirect('/dashboard'));
app.get('/dashboard', async (_req, res) => {
  const todasFacturas = await listarFacturas.ejecutar({});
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
    metrics: { facturasMes, montoCobrado, pendientes, vencidas },
  });
});
app.use('/facturacion', facturacionRouter);
app.use('/contabilidad', contabilidadRouter);
app.use('/proyectos', proyectosRouter);
app.use('/clientes', clientesRouter);
app.use('/rrhh', rrhhRouter);
app.use('/gastos', gastosRouter);
app.use('/inventario', inventarioRouter);

// 404
app.use((_req, res) => {
  res.status(404).render('404', { title: 'Página no encontrada', breadcrumb: [] });
});

export default app;
