import { Router } from 'express';
import { lista, formularioCrear, crear, detalle, consultarDte, pagar, anular } from './FacturacionController.js';
import { requireRol } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', lista);
router.get('/nueva', requireRol('administracion', 'contador', 'comercial'), formularioCrear);
router.post('/nueva', requireRol('administracion', 'contador', 'comercial'), crear);
// Rutas de acción deben ir antes de /:id para no ser capturadas por ese parámetro
router.post('/:id/pagar', requireRol('administracion', 'contador'), pagar);
router.post('/:id/anular', requireRol('administracion', 'contador'), anular);
router.post('/:id/consultar-dte', consultarDte);
router.get('/:id', detalle);

export default router;
