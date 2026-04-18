import { Router } from 'express';
import {
  lista, formularioCrear, crear, detalle, formularioEditar, actualizar,
  listaAsistenciaGlobal, listaAsistencia, formularioRegistrarAsistencia, registrarAsistenciaPost,
  listaLiquidacionesGlobal, listaLiquidacionesEmpleado,
  formularioGenerarLiquidacion, generarLiquidacionPost,
  detalleLiquidacion, cambiarEstadoLiquidacionPost,
} from './RrhhController.js';
import { requireRol } from '../middleware/authMiddleware.js';

const router = Router();

// Todo el módulo RRHH requiere al menos rol contador
router.use(requireRol('administracion', 'contador'));

// ── Empleados ────────────────────────────────────────────────────────────────
router.get('/', lista);
router.get('/nuevo', requireRol('administracion'), formularioCrear);
router.post('/nuevo', requireRol('administracion'), crear);

// ── Asistencia global (debe ir antes de /:id para no ser capturada) ─────────
router.get('/asistencia', listaAsistenciaGlobal);

// ── Liquidaciones globales (deben ir antes de /:id) ─────────────────────────
router.get('/liquidaciones', listaLiquidacionesGlobal);
router.get('/liquidaciones/:liquidacionId', detalleLiquidacion);
router.post('/liquidaciones/:liquidacionId/estado', requireRol('administracion', 'contador'), cambiarEstadoLiquidacionPost);

// ── Empleado individual ───────────────────────────────────────────────────────
router.get('/:id', detalle);
router.get('/:id/editar', requireRol('administracion'), formularioEditar);
router.post('/:id/editar', requireRol('administracion'), actualizar);

// ── Asistencia ───────────────────────────────────────────────────────────────
router.get('/:id/asistencia', listaAsistencia);
router.get('/:id/asistencia/registrar', requireRol('administracion', 'contador'), formularioRegistrarAsistencia);
router.post('/:id/asistencia/registrar', requireRol('administracion', 'contador'), registrarAsistenciaPost);

// ── Liquidaciones por empleado ────────────────────────────────────────────────
router.get('/:id/liquidaciones', listaLiquidacionesEmpleado);
router.get('/:id/liquidaciones/generar', requireRol('administracion', 'contador'), formularioGenerarLiquidacion);
router.post('/:id/liquidaciones/generar', requireRol('administracion', 'contador'), generarLiquidacionPost);

export default router;
