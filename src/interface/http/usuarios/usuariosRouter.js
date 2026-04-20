import { Router } from 'express';
import { 
  lista, 
  formularioCrear, 
  crear, 
  formularioEditar, 
  actualizar, 
  eliminar
} from './UsuariosController.js';

const router = Router();

// CRUD de usuarios (solo administradores)
router.get('/', lista);
router.get('/nuevo', formularioCrear);
router.post('/nuevo', crear);
router.get('/:id/editar', formularioEditar);
router.post('/:id/editar', actualizar);
router.post('/:id/eliminar', eliminar);

export default router;
