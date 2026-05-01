import { Router } from 'express';
import { lista, formularioCrear, crear, detalle, cambiarEstadoAction, imprimirOrden } from './OrdenesCompraController.js';
import { requireRol } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireRol('administracion', 'contador'));

router.get('/', lista);
router.get('/nuevo', formularioCrear);
router.post('/nuevo', crear);
router.get('/:id', detalle);
router.get('/:id/imprimir', imprimirOrden);
router.post('/:id/estado', cambiarEstadoAction);

export default router;
