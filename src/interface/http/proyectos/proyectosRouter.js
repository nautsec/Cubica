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
router.get('/nuevo', requireRol('administracion', 'comercial', 'contador'), formularioCrear);
router.post('/nuevo', requireRol('administracion', 'comercial', 'contador'), crear);
router.get('/:id', detalle);
router.get('/:id/editar', requireRol('administracion', 'comercial', 'contador'), formularioEditar);
router.post('/:id/editar', requireRol('administracion', 'comercial', 'contador'), actualizar);
router.post('/:id/eliminar', requireRol('administracion'), eliminar);
router.post('/:id/estado', requireRol('administracion', 'comercial', 'contador'), cambiarEstado);
router.post('/:id/facturas', requireRol('administracion', 'contador', 'comercial'), vincularFactura);
router.post('/:id/tareas', requireRol('administracion', 'comercial', 'contador', 'operaciones'), crearTareaAction);
router.post('/:id/tareas/:tareaId/editar', requireRol('administracion', 'comercial', 'contador', 'operaciones'), actualizarTareaAction);
router.post('/:id/tareas/:tareaId/eliminar', requireRol('administracion', 'comercial', 'contador'), eliminarTareaAction);

export default router;
