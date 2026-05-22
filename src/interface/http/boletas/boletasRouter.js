import { Router } from 'express';
import { 
  lista, formularioCrear, crear, detalle, anular, imprimir,
  sincronizar, emitirDte 
} from './BoletasController.js';
import { requireRol } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', lista);
router.post('/sincronizar', requireRol('administracion', 'contador'), sincronizar);
router.get('/nueva', requireRol('administracion', 'contador', 'comercial'), formularioCrear);
router.post('/nueva', requireRol('administracion', 'contador', 'comercial'), crear);
router.post('/:id/anular', requireRol('administracion', 'contador'), anular);
router.post('/:id/emitir-dte', requireRol('administracion', 'contador'), emitirDte);
router.get('/:id/imprimir', imprimir);
router.get('/:id', detalle);

export default router;
