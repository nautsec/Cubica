import { Router } from 'express';
import {
  lista,
  formularioImportar,
  importarAction,
  formularioConciliar,
  conciliarAction,
  desconciliarAction,
} from './BancoController.js';
import { requireRol } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireRol('administracion', 'contador'));

router.get('/', lista);
router.get('/importar', formularioImportar);
router.post('/importar', importarAction);
router.get('/:id/conciliar', formularioConciliar);
router.post('/:id/conciliar', conciliarAction);
router.post('/:id/desconciliar', desconciliarAction);

export default router;
