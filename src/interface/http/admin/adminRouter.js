import { Router } from 'express';
import { requireAuth, requirePermission } from '../middleware/authMiddleware.js';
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

// Empresa (singleton)
router.get('/empresa', requirePermission('admin:empresa'), empresa);
router.post('/empresa', requirePermission('admin:empresa'), guardarEmpresa);

// Configuración global
router.get('/configuracion', requirePermission('admin:configuracion'), configuracion);
router.post('/configuracion', requirePermission('admin:configuracion'), guardarConfiguracion);

// Plantillas de documentos
router.get('/plantillas', requirePermission('admin:plantillas'), plantillas);
router.get('/plantillas/nueva', requirePermission('admin:plantillas'), nuevaPlantilla);
router.post('/plantillas/nueva', requirePermission('admin:plantillas'), uploadOdt.single('archivoOdt'), guardarPlantilla);
router.post('/plantillas/preview-live', requirePermission('admin:plantillas'), previsualizarPlantillaLive);
router.get('/plantillas/:id/preview', requirePermission('admin:plantillas'), previsualizarPlantilla);
router.get('/plantillas/:id/editar', requirePermission('admin:plantillas'), editarPlantilla);
router.post('/plantillas/:id/editar', requirePermission('admin:plantillas'), uploadOdt.single('archivoOdt'), actualizarPlantillaCtrl);
router.post('/plantillas/:id/default', requirePermission('admin:plantillas'), establecerDefault);

// Gestión de usuarios y roles
router.get('/usuarios', requirePermission('admin:usuarios'), usuarios);
router.get('/usuarios/:id/editar', requirePermission('admin:usuarios'), editarUsuario);
router.post('/usuarios/:id/editar', requirePermission('admin:usuarios'), actualizarUsuario);
router.post('/usuarios/:id/rol', requirePermission('admin:usuarios'), cambiarRolUsuario);

// Gestión de Roles (RBAC)
router.get('/roles', requirePermission('admin:usuarios'), listaRoles);
router.get('/roles/nuevo', requirePermission('admin:usuarios'), formularioCrearRol);
router.post('/roles/nuevo', requirePermission('admin:usuarios'), crearRol);
router.get('/roles/:id/clonar', requirePermission('admin:usuarios'), clonarRol);
router.get('/roles/:id/editar', requirePermission('admin:usuarios'), formularioEditarRol);
router.post('/roles/:id/editar', requirePermission('admin:usuarios'), editarRol);
router.post('/roles/:id/eliminar', requirePermission('admin:usuarios'), eliminarRol);

export default router;
