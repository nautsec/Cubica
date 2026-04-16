import { Router } from 'express';
import {
  lista,
  formularioCrear,
  crear,
  formularioImportar,
  importarCsvAction,
  formularioSincronizar,
  sincronizarRcv,
  eliminar,
} from './GastosController.js';

const router = Router();

router.get('/', lista);
router.get('/nuevo', formularioCrear);
router.post('/nuevo', crear);
router.get('/importar', formularioImportar);
router.post('/importar', importarCsvAction);
router.get('/sincronizar', formularioSincronizar);
router.post('/sincronizar', sincronizarRcv);
router.post('/:id/eliminar', eliminar);

export default router;
