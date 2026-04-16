import { Router } from 'express';
import { lista, formularioCrear, crear, detalle, formularioEditar, actualizar } from './RrhhController.js';
import { requireRol } from '../middleware/authMiddleware.js';

const router = Router();

// Todo el módulo RRHH requiere al menos rol contador
router.use(requireRol('administracion', 'contador'));

router.get('/', lista);
router.get('/nuevo', requireRol('administracion'), formularioCrear);
router.post('/nuevo', requireRol('administracion'), crear);
router.get('/:id', detalle);
router.get('/:id/editar', requireRol('administracion'), formularioEditar);
router.post('/:id/editar', requireRol('administracion'), actualizar);

export default router;
