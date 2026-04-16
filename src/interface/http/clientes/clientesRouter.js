import { Router } from 'express';
import {
  lista,
  formularioCrear,
  crear,
  detalle,
  formularioEditar,
  actualizar,
  eliminar,
} from './ClientesController.js';
import { requireRol } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', lista);
router.get('/nuevo', requireRol('administracion', 'comercial'), formularioCrear);
router.post('/nuevo', requireRol('administracion', 'comercial'), crear);
router.get('/:id', detalle);
router.get('/:id/editar', requireRol('administracion', 'comercial'), formularioEditar);
router.post('/:id/editar', requireRol('administracion', 'comercial'), actualizar);
router.post('/:id/eliminar', requireRol('administracion'), eliminar);

export default router;
