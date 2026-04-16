import { Router } from 'express';
import {
  lista,
  formularioCrear,
  crear,
  detalle,
  formularioEditar,
  editar,
  registrarMovimientoAction,
  eliminar,
} from './InventarioController.js';
import { requireRol } from '../middleware/authMiddleware.js';

const inventarioRouter = Router();

inventarioRouter.get('/', lista);
inventarioRouter.get('/nuevo', formularioCrear);
inventarioRouter.post('/nuevo', crear);
inventarioRouter.get('/:id', detalle);
inventarioRouter.get('/:id/editar', formularioEditar);
inventarioRouter.post('/:id/editar', editar);
inventarioRouter.post('/:id/movimiento', registrarMovimientoAction);
inventarioRouter.post('/:id/eliminar', requireRol('administracion'), eliminar);

export default inventarioRouter;
