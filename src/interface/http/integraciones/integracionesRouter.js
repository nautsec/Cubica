import { Router } from 'express';
import { requireAuth, requireRol } from '../middleware/authMiddleware.js';
import * as ctrl from './IntegracionesController.js';

const router = Router();

router.use(requireAuth);
router.use(requireRol('administracion'));

router.get('/', ctrl.lista);
router.post('/', ctrl.crear);
router.post('/:id/revocar', ctrl.revocar);
router.post('/:id/regenerar', ctrl.regenerar);
router.post('/:id/eliminar', ctrl.eliminar);

export default router;
