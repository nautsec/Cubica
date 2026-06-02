import { Router } from 'express';
import {
  lista,
  formularioCrear,
  crear,
  formularioImportar,
  importarCsvAction,
  eliminar,
  sincronizar,
  acuseReciboAction,
  exportarExcel,
  exportarPdf,
} from './GastosController.js';
import { requirePermission } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', requirePermission('compras:ver'), lista);
router.get('/exportar/excel', requirePermission('compras:ver'), exportarExcel);
router.get('/exportar/pdf', requirePermission('compras:ver'), exportarPdf);
router.post('/sincronizar', requirePermission('compras:sincronizar'), sincronizar);
router.post('/:id/acuse', requirePermission('compras:gestionar'), acuseReciboAction);
router.get('/nuevo', requirePermission('compras:gestionar'), formularioCrear);
router.post('/nuevo', requirePermission('compras:gestionar'), crear);
router.get('/importar', requirePermission('compras:importar'), formularioImportar);
router.post('/importar', requirePermission('compras:importar'), importarCsvAction);
router.post('/:id/eliminar', requirePermission('compras:gestionar'), eliminar);

export default router;
