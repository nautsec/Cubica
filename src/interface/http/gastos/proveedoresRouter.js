import { Router } from 'express';
import { lista, formularioCrear, crear, detalle, actualizar } from './ProveedoresController.js';
import { requireRol } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireRol('administracion', 'contador'));

router.get('/', lista);
router.get('/nuevo', formularioCrear);
router.post('/nuevo', crear);
router.get('/:id', detalle);
router.post('/:id/editar', actualizar);

export default router;
