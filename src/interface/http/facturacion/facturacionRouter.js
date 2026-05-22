import { Router } from 'express';
import { 
  lista, formularioCrear, crear, detalle, pagar, anular, formularioEditar, editar, imprimir,
  sincronizar, emitirDte
} from './FacturacionController.js';
import { requireRol } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', lista);
router.post('/sincronizar', requireRol('administracion', 'contador'), sincronizar);
router.get('/nueva', requireRol('administracion', 'contador', 'comercial'), formularioCrear);
router.post('/nueva', requireRol('administracion', 'contador', 'comercial'), crear);
// Rutas de acción deben ir antes de /:id para no ser capturadas por ese parámetro
router.post('/:id/pagar', requireRol('administracion', 'contador'), pagar);
router.post('/:id/anular', requireRol('administracion', 'contador'), anular);
router.post('/:id/emitir-dte', requireRol('administracion', 'contador'), emitirDte);
router.get('/:id/imprimir', imprimir);
router.get('/:id/editar', requireRol('administracion', 'contador', 'comercial'), formularioEditar);
router.post('/:id/editar', requireRol('administracion', 'contador', 'comercial'), editar);
router.get('/:id', detalle);

export default router;
