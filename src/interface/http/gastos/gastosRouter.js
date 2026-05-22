import { Router } from 'express';
import {
  lista,
  formularioCrear,
  crear,
  formularioImportar,
  importarCsvAction,
  eliminar,
  sincronizar,
} from './GastosController.js';
import { requireRol } from '../middleware/authMiddleware.js';

const router = Router();

// Todo el módulo de gastos requiere al menos rol contador
router.use(requireRol('administracion', 'contador'));

router.get('/', lista);
router.post('/sincronizar', sincronizar);
router.get('/nuevo', formularioCrear);
router.post('/nuevo', crear);
router.get('/importar', formularioImportar);
router.post('/importar', importarCsvAction);
router.post('/:id/eliminar', eliminar);

export default router;
