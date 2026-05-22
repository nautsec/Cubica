import { Router } from 'express';
import { lista, formularioCrear, crear, detalle, cambiarEstadoAction, imprimirOrden } from './OrdenesCompraController.js';
import { requirePermission } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', requirePermission('compras:ver'), lista);
router.get('/nuevo', requirePermission('compras:gestionar'), formularioCrear);
router.post('/nuevo', requirePermission('compras:gestionar'), crear);
router.get('/:id', requirePermission('compras:ver'), detalle);
router.get('/:id/imprimir', requirePermission('compras:ver'), imprimirOrden);
router.post('/:id/estado', requirePermission('compras:gestionar'), cambiarEstadoAction);

export default router;
