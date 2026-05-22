import { Router } from 'express';
import {
  lista,
  formularioImportar,
  importarAction,
  formularioConciliar,
  conciliarAction,
  desconciliarAction,
} from './BancoController.js';
import { requirePermission } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', requirePermission('contabilidad:ver'), lista);
router.get('/importar', requirePermission('contabilidad:asientos'), formularioImportar);
router.post('/importar', requirePermission('contabilidad:asientos'), importarAction);
router.get('/:id/conciliar', requirePermission('contabilidad:asientos'), formularioConciliar);
router.post('/:id/conciliar', requirePermission('contabilidad:asientos'), conciliarAction);
router.post('/:id/desconciliar', requirePermission('contabilidad:asientos'), desconciliarAction);

export default router;
