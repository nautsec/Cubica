import { Router } from 'express';
import { lista, formularioCrear, crear, detalle, actualizar } from './ProveedoresController.js';
import { requirePermission } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', requirePermission('compras:ver'), lista);
router.get('/nuevo', requirePermission('compras:gestionar'), formularioCrear);
router.post('/nuevo', requirePermission('compras:gestionar'), crear);
router.get('/:id', requirePermission('compras:ver'), detalle);
router.post('/:id/editar', requirePermission('compras:gestionar'), actualizar);

export default router;
