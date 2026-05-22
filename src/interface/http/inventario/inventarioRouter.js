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
inventarioRouter.get('/nuevo', requireRol('administracion', 'bodega'), formularioCrear);
inventarioRouter.post('/nuevo', requireRol('administracion', 'bodega'), crear);
inventarioRouter.get('/:id', detalle);
inventarioRouter.get('/:id/editar', requireRol('administracion', 'bodega'), formularioEditar);
inventarioRouter.post('/:id/editar', requireRol('administracion', 'bodega'), editar);
inventarioRouter.get('/:id/emitir-guia', requireRol('administracion', 'bodega'), formularioEmitirGuia);
inventarioRouter.post('/:id/emitir-guia', requireRol('administracion', 'bodega'), emitirGuia);
inventarioRouter.post('/:id/movimiento', requireRol('administracion', 'bodega'), registrarMovimientoAction);
inventarioRouter.post('/:id/eliminar', requireRol('administracion'), eliminar);

export default inventarioRouter;
