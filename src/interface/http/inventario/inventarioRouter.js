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
  formularioEmitirGuia,
  emitirGuia,
  exportarExcel,
  exportarPdf
} from './InventarioController.js';
import { requirePermission } from '../middleware/authMiddleware.js';

const inventarioRouter = Router();

inventarioRouter.get('/', requirePermission('inventario:ver'), lista);
inventarioRouter.get('/exportar/excel', requirePermission('inventario:ver'), exportarExcel);
inventarioRouter.get('/exportar/pdf', requirePermission('inventario:ver'), exportarPdf);
inventarioRouter.get('/nuevo', requirePermission('inventario:gestionar'), formularioCrear);
inventarioRouter.post('/nuevo', requirePermission('inventario:gestionar'), crear);
inventarioRouter.get('/:id', requirePermission('inventario:ver'), detalle);
inventarioRouter.get('/:id/editar', requirePermission('inventario:gestionar'), formularioEditar);
inventarioRouter.post('/:id/editar', requirePermission('inventario:gestionar'), editar);
inventarioRouter.get('/:id/emitir-guia', requirePermission('inventario:emitir-guia'), formularioEmitirGuia);
inventarioRouter.post('/:id/emitir-guia', requirePermission('inventario:emitir-guia'), emitirGuia);
inventarioRouter.post('/:id/movimiento', requirePermission('inventario:movimientos'), registrarMovimientoAction);
inventarioRouter.post('/:id/eliminar', requirePermission('inventario:gestionar'), eliminar);

export default inventarioRouter;
