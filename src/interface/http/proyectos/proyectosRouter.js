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
import { requireRol } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', lista);
router.get('/nuevo', formularioCrear);
router.post('/nuevo', crear);
router.get('/:id', detalle);
router.get('/:id/editar', formularioEditar);
router.post('/:id/editar', actualizar);
router.post('/:id/eliminar', requireRol('administracion'), eliminar);
router.post('/:id/estado', cambiarEstado);
router.post('/:id/facturas', vincularFactura);
router.post('/:id/tareas', crearTareaAction);
router.post('/:id/tareas/:tareaId/editar', actualizarTareaAction);
router.post('/:id/tareas/:tareaId/eliminar', eliminarTareaAction);
router.post('/:id/estado', cambiarEstado);
router.post('/:id/facturas', vincularFactura);
router.post('/:id/tareas', crearTareaAction);
router.post('/:id/tareas/:tareaId/editar', actualizarTareaAction);
router.post('/:id/tareas/:tareaId/eliminar', eliminarTareaAction);

export default router;
