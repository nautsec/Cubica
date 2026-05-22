import { Router } from 'express';
import {
  lista,
  formularioCrear,
  crear,
  detalle,
  formularioEditar,
  actualizar,
  eliminar,
  cambiarEstado,
  vincularFactura,
  crearTareaAction,
  actualizarTareaAction,
  eliminarTareaAction,
} from './ProyectosController.js';
import { requirePermission } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', requirePermission('proyectos:ver'), lista);
router.get('/nuevo', requirePermission('proyectos:gestionar'), formularioCrear);
router.post('/nuevo', requirePermission('proyectos:gestionar'), crear);
router.get('/:id', requirePermission('proyectos:ver'), detalle);
router.get('/:id/editar', requirePermission('proyectos:gestionar'), formularioEditar);
router.post('/:id/editar', requirePermission('proyectos:gestionar'), actualizar);
router.post('/:id/eliminar', requirePermission('proyectos:gestionar'), eliminar);
router.post('/:id/estado', requirePermission('proyectos:gestionar'), cambiarEstado);
router.post('/:id/facturas', requirePermission('proyectos:vincular'), vincularFactura);
router.post('/:id/tareas', requirePermission('proyectos:tareas'), crearTareaAction);
router.post('/:id/tareas/:tareaId/editar', requirePermission('proyectos:tareas'), actualizarTareaAction);
router.post('/:id/tareas/:tareaId/eliminar', requirePermission('proyectos:tareas'), eliminarTareaAction);

export default router;
