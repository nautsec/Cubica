import { Router } from 'express';
import { requireAuth, requirePermission } from '../middleware/authMiddleware.js';
import * as ctrl from './IntegracionesController.js';

const router = Router();

router.use(requireAuth);

router.get('/', requirePermission('admin:configuracion'), ctrl.lista);
router.post('/', requirePermission('admin:configuracion'), ctrl.crear);
router.post('/:id/revocar', requirePermission('admin:configuracion'), ctrl.revocar);
router.post('/:id/regenerar', requirePermission('admin:configuracion'), ctrl.regenerar);
router.post('/:id/eliminar', requirePermission('admin:configuracion'), ctrl.eliminar);

export default router;
