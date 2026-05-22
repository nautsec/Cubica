import { Router } from 'express';
import { 
  lista, formularioCrear, crear, detalle, anular, imprimir,
  sincronizar, emitirDte,
  exportarExcel, exportarPdf
} from './BoletasController.js';
import { requirePermission } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', requirePermission('ventas:ver'), lista);
router.get('/exportar/excel', requirePermission('ventas:ver'), exportarExcel);
router.get('/exportar/pdf', requirePermission('ventas:ver'), exportarPdf);
router.post('/sincronizar', requirePermission('ventas:sincronizar'), sincronizar);
router.get('/nueva', requirePermission('ventas:gestionar'), formularioCrear);
router.post('/nueva', requirePermission('ventas:gestionar'), crear);
router.post('/:id/anular', requirePermission('ventas:gestionar'), anular);
router.post('/:id/emitir-dte', requirePermission('ventas:emitir-dte'), emitirDte);
router.get('/:id/imprimir', requirePermission('ventas:imprimir'), imprimir);
router.get('/:id', requirePermission('ventas:ver'), detalle);

export default router;
