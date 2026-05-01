import { Router } from 'express';
import {
  lista, formularioCrear, crear, detalle, formularioEditar, actualizar,
  listaAsistenciaGlobal, listaAsistencia, formularioRegistrarAsistencia, registrarAsistenciaPost,
  listaLiquidacionesGlobal, listaLiquidacionesEmpleado,
  formularioGenerarLiquidacion, generarLiquidacionPost,
  detalleLiquidacion, cambiarEstadoLiquidacionPost, imprimirLiquidacion,
} from './RrhhController.js';
import {
  listaAfps, formularioCrearAfp, crearAfpPost, formularioEditarAfp, actualizarAfpPost,
  listaIsapres, formularioCrearIsapre, crearIsaprePost, formularioEditarIsapre, actualizarIsaprePost,
} from './AdminPrevisionController.js';
import { requireRol } from '../middleware/authMiddleware.js';

const router = Router();

// Todo el módulo RRHH requiere al menos rol contador o rrhh
router.use(requireRol('administracion', 'contador', 'rrhh'));

// ── Empleados ────────────────────────────────────────────────────────────────
router.get('/', lista);
router.get('/nuevo', requireRol('administracion', 'rrhh'), formularioCrear);
router.post('/nuevo', requireRol('administracion', 'rrhh'), crear);

// ── Asistencia global (debe ir antes de /:id para no ser capturada) ─────────
router.get('/asistencia', listaAsistenciaGlobal);

// ── Liquidaciones globales (deben ir antes de /:id) ─────────────────────────
router.get('/liquidaciones', listaLiquidacionesGlobal);
router.get('/liquidaciones/:liquidacionId', detalleLiquidacion);
router.get('/liquidaciones/:liquidacionId/imprimir', imprimirLiquidacion);
router.post('/liquidaciones/:liquidacionId/estado', requireRol('administracion', 'contador', 'rrhh'), cambiarEstadoLiquidacionPost);

// ── Administración de Previsión (AFP e Isapres) ──────────────────────────────
router.get('/admin/afp', requireRol('administracion'), listaAfps);
router.get('/admin/afp/nueva', requireRol('administracion'), formularioCrearAfp);
router.post('/admin/afp', requireRol('administracion'), crearAfpPost);
router.get('/admin/afp/:id/editar', requireRol('administracion'), formularioEditarAfp);
router.post('/admin/afp/:id', requireRol('administracion'), actualizarAfpPost);

router.get('/admin/isapres', requireRol('administracion'), listaIsapres);
router.get('/admin/isapres/nueva', requireRol('administracion'), formularioCrearIsapre);
router.post('/admin/isapres', requireRol('administracion'), crearIsaprePost);
router.get('/admin/isapres/:id/editar', requireRol('administracion'), formularioEditarIsapre);
router.post('/admin/isapres/:id', requireRol('administracion'), actualizarIsaprePost);

// ── Empleado individual ───────────────────────────────────────────────────────
router.get('/:id', detalle);
router.get('/:id/editar', requireRol('administracion', 'rrhh'), formularioEditar);
router.post('/:id/editar', requireRol('administracion', 'rrhh'), actualizar);

// ── Asistencia ───────────────────────────────────────────────────────────────
router.get('/:id/asistencia', listaAsistencia);
router.get('/:id/asistencia/registrar', requireRol('administracion', 'contador', 'rrhh'), formularioRegistrarAsistencia);
router.post('/:id/asistencia/registrar', requireRol('administracion', 'contador', 'rrhh'), registrarAsistenciaPost);

// ── Liquidaciones por empleado ────────────────────────────────────────────────
router.get('/:id/liquidaciones', listaLiquidacionesEmpleado);
router.get('/:id/liquidaciones/generar', requireRol('administracion', 'contador', 'rrhh'), formularioGenerarLiquidacion);
router.post('/:id/liquidaciones/generar', requireRol('administracion', 'contador', 'rrhh'), generarLiquidacionPost);

export default router;
