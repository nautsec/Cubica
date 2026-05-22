import { Router } from 'express';
import { 
  lista, 
  formularioCrear, 
  crear, 
  formularioEditar, 
  actualizar, 
  eliminar
} from './UsuariosController.js';
import { requirePermission } from '../middleware/authMiddleware.js';

const router = Router();

// CRUD de usuarios (solo personal autorizado)
router.get('/', requirePermission('admin:usuarios'), lista);
router.get('/nuevo', requirePermission('admin:usuarios'), formularioCrear);
router.post('/nuevo', requirePermission('admin:usuarios'), crear);
router.get('/:id/editar', requirePermission('admin:usuarios'), formularioEditar);
router.post('/:id/editar', requirePermission('admin:usuarios'), actualizar);
router.post('/:id/eliminar', requirePermission('admin:usuarios'), eliminar);

export default router;
