import { Router } from 'express';
import {
  lista,
  formularioCrear,
  crear,
  detalle,
  formularioEditar,
  actualizar,
  eliminar,
} from './ClientesController.js';

const router = Router();

router.get('/', lista);
router.get('/nuevo', formularioCrear);
router.post('/nuevo', crear);
router.get('/:id', detalle);
router.get('/:id/editar', formularioEditar);
router.post('/:id/editar', actualizar);
router.post('/:id/eliminar', eliminar);

export default router;
