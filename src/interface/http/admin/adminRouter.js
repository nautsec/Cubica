import { Router } from 'express';
import { requireAuth, requireRol, requirePermission } from '../middleware/authMiddleware.js';
import {
  empresa,
  guardarEmpresa,
  configuracion,
  guardarConfiguracion,
  plantillas,
  nuevaPlantilla,
  guardarPlantilla,
  editarPlantilla,
  actualizarPlantillaCtrl,
  establecerDefault,
  previsualizarPlantilla,
  previsualizarPlantillaLive,
  usuarios,
  editarUsuario,
  actualizarUsuario,
  cambiarRolUsuario,
  listaRoles,
  formularioCrearRol,
  crearRol,
  formularioEditarRol,
  clonarRol,
  editarRol,
  eliminarRol,
  uploadOdt,
} from './AdminController.js';

const router = Router();

// Nota: requireAuth y requireRol('administracion') aplicados en app.js
// Se mantiene aquí como segunda capa de defensa (defense-in-depth)
router.use(requireRol('administracion'));

// Empresa (singleton)
router.get('/empresa', empresa);
router.post('/empresa', guardarEmpresa);

// Configuración global
router.get('/configuracion', configuracion);
router.post('/configuracion', guardarConfiguracion);

// Plantillas de documentos
router.get('/plantillas', plantillas);
router.get('/plantillas/nueva', nuevaPlantilla);
router.post('/plantillas/nueva', uploadOdt.single('archivoOdt'), guardarPlantilla);
router.post('/plantillas/preview-live', previsualizarPlantillaLive);
router.get('/plantillas/:id/preview', previsualizarPlantilla);
router.get('/plantillas/:id/editar', editarPlantilla);
router.post('/plantillas/:id/editar', uploadOdt.single('archivoOdt'), actualizarPlantillaCtrl);
router.post('/plantillas/:id/default', establecerDefault);

// Gestión de usuarios
router.get('/usuarios', usuarios);
router.get('/usuarios/:id/editar', editarUsuario);
router.post('/usuarios/:id/editar', actualizarUsuario);
router.post('/usuarios/:id/rol', cambiarRolUsuario);

// Gestión de Roles (RBAC)
router.get('/roles', requirePermission('admin:usuarios'), listaRoles);
router.get('/roles/nuevo', requirePermission('admin:usuarios'), formularioCrearRol);
router.post('/roles/nuevo', requirePermission('admin:usuarios'), crearRol);
router.get('/roles/:id/clonar', requirePermission('admin:usuarios'), clonarRol);
router.get('/roles/:id/editar', requirePermission('admin:usuarios'), formularioEditarRol);
router.post('/roles/:id/editar', requirePermission('admin:usuarios'), editarRol);
router.post('/roles/:id/eliminar', requirePermission('admin:usuarios'), eliminarRol);

export default router;
