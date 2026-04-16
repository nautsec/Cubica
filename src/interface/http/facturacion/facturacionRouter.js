import { Router } from 'express';
import { lista, formularioCrear, crear, detalle, consultarDte, pagar, anular } from './FacturacionController.js';

const router = Router();

router.get('/', lista);
router.get('/nueva', formularioCrear);
router.post('/nueva', crear);
// Rutas de acción deben ir antes de /:id para no ser capturadas por ese parámetro
router.post('/:id/pagar', pagar);
router.post('/:id/anular', anular);
router.post('/:id/consultar-dte', consultarDte);
router.get('/:id', detalle);

export default router;
