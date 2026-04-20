import { Router } from 'express';
import { 
  lista, 
  formularioCrear, 
  crear, 
  formularioEditar, 
  actualizar, 
  eliminar,
  perfil,
  formularioCambiarPassword,
  cambiarPassword
} from './UsuariosController.js';

const router = Router();

// Perfil y cambio de contraseña (usuario actual)
router.get('/perfil', perfil);
router.get('/cambiar-password', formularioCambiarPassword);
router.post('/cambiar-password', cambiarPassword);

// CRUD de usuarios (administración)
router.get('/', lista);
router.get('/nuevo', formularioCrear);
router.post('/nuevo', crear);
router.get('/:id/editar', formularioEditar);
router.post('/:id/editar', actualizar);
router.post('/:id/eliminar', eliminar);

export default router;
