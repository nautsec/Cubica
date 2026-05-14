import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { ListarFacturas } from '../../../application/facturacion/ListarFacturas.js';
import { ObtenerProyeccionFlujoCaja } from '../../../application/contabilidad/ObtenerProyeccionFlujoCaja.js';
import { SequelizeFacturaRepository } from '../../../infrastructure/repositories/SequelizeFacturaRepository.js';
import { SequelizeGastoRepository } from '../../../infrastructure/repositories/SequelizeGastoRepository.js';
import { SequelizeLiquidacionRepository } from '../../../infrastructure/repositories/SequelizeLiquidacionRepository.js';

const router = Router();
const facturaRepo = new SequelizeFacturaRepository();
const gastoRepo = new SequelizeGastoRepository();
const liqRepo = new SequelizeLiquidacionRepository();
const listarFacturas = new ListarFacturas(facturaRepo);
const obtenerProyeccion = new ObtenerProyeccionFlujoCaja(facturaRepo, gastoRepo, liqRepo);

router.get('/dashboard', requireAuth, async (_req, res) => {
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

export default router;
