import { Router } from 'express';
import { lista, formularioCrear, crear, detalle, consultarDte } from './FacturacionController.js';

const router = Router();

router.get('/', lista);
router.get('/nueva', formularioCrear);
router.post('/nueva', crear);
// Ruta DTE debe ir antes de /:id para no ser capturada por ese parámetro
router.post('/:id/consultar-dte', consultarDte);
router.get('/:id', detalle);

export default router;
