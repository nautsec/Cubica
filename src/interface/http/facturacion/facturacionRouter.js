import { Router } from 'express';
import { 
  lista, formularioCrear, crear, detalle, pagar, anular, formularioEditar, editar, imprimir,
  sincronizar,
  sincronizarPagosAction,
  emitirDte,
  exportarExcel,
  exportarPdf
  } from './FacturacionController.js';
  import { requirePermission } from '../middleware/authMiddleware.js';

  const router = Router();

  router.get('/', requirePermission('ventas:ver'), lista);
  router.get('/exportar/excel', requirePermission('ventas:ver'), exportarExcel);
  router.get('/exportar/pdf', requirePermission('ventas:ver'), exportarPdf);
  router.post('/sincronizar', requirePermission('ventas:sincronizar'), sincronizar);
  router.post('/sincronizar-pagos', requirePermission('ventas:sincronizar'), sincronizarPagosAction);
  router.get('/nueva', requirePermission('ventas:gestionar'), formularioCrear);
router.post('/nueva', requirePermission('ventas:gestionar'), crear);
// Rutas de acción deben ir antes de /:id para no ser capturadas por ese parámetro
router.post('/:id/pagar', requirePermission('ventas:pagar'), pagar);
router.post('/:id/anular', requirePermission('ventas:gestionar'), anular);
router.post('/:id/emitir-dte', requirePermission('ventas:emitir-dte'), emitirDte);
router.get('/:id/imprimir', requirePermission('ventas:imprimir'), imprimir);
router.get('/:id/editar', requirePermission('ventas:gestionar'), formularioEditar);
router.post('/:id/editar', requirePermission('ventas:gestionar'), editar);
router.get('/:id', requirePermission('ventas:ver'), detalle);

export default router;
