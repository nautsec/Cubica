import { Router } from 'express';
import { lista, ver } from './DocumentosController.js';
import { requirePermission } from '../middleware/authMiddleware.js';

const router = Router();

// El repositorio documental actúa como una bitácora de auditoría
router.get('/', requirePermission('admin:configuracion'), lista);
router.get('/:id', requirePermission('admin:configuracion'), ver);

export default router;
