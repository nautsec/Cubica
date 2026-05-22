import { Router } from 'express';
import {
  lista, formularioCrear, crear, detalle, formularioEditar, actualizar,
  listaAsistenciaGlobal, listaAsistencia, formularioRegistrarAsistencia, registrarAsistenciaPost,
  listaLiquidacionesGlobal, listaLiquidacionesEmpleado,
  formularioGenerarLiquidacion, generarLiquidacionPost,
  detalleLiquidacion, cambiarEstadoLiquidacionPost, imprimirLiquidacion,
  exportarEmpleadosExcel, exportarEmpleadosPdf,
  exportarLiquidacionesExcel, exportarLiquidacionesPdf,
} from './RrhhController.js';
import {
  listaAfps, formularioCrearAfp, crearAfpPost, formularioEditarAfp, actualizarAfpPost,
  listaIsapres, formularioCrearIsapre, crearIsaprePost, formularioEditarIsapre, actualizarIsaprePost,
} from './AdminPrevisionController.js';
import { requirePermission } from '../middleware/authMiddleware.js';

const router = Router();

// ── Empleados ────────────────────────────────────────────────────────────────
router.get('/', requirePermission('rrhh:empleados'), lista);
router.get('/exportar/excel', requirePermission('rrhh:empleados'), exportarEmpleadosExcel);
router.get('/exportar/pdf', requirePermission('rrhh:empleados'), exportarEmpleadosPdf);
router.get('/nuevo', requirePermission('rrhh:empleados'), formularioCrear);
router.post('/nuevo', requirePermission('rrhh:empleados'), crear);

// ── Asistencia global (debe ir antes de /:id para no ser capturada) ─────────
router.get('/asistencia', requirePermission('rrhh:asistencia'), listaAsistenciaGlobal);

// ── Liquidaciones globales (deben ir antes de /:id) ─────────────────────────
router.get('/liquidaciones', requirePermission('rrhh:liquidaciones'), listaLiquidacionesGlobal);
router.get('/liquidaciones/exportar/excel', requirePermission('rrhh:liquidaciones'), exportarLiquidacionesExcel);
router.get('/liquidaciones/exportar/pdf', requirePermission('rrhh:liquidaciones'), exportarLiquidacionesPdf);
router.get('/liquidaciones/:liquidacionId', requirePermission('rrhh:liquidaciones'), detalleLiquidacion);
router.get('/liquidaciones/:liquidacionId/imprimir', requirePermission('rrhh:liquidaciones'), imprimirLiquidacion);
router.post('/liquidaciones/:liquidacionId/estado', requirePermission('rrhh:pagar'), cambiarEstadoLiquidacionPost);

// ── Administración de Previsión (AFP e Isapres) ──────────────────────────────
router.get('/admin/afp', requirePermission('rrhh:configuracion'), listaAfps);
router.get('/admin/afp/nueva', requirePermission('rrhh:configuracion'), formularioCrearAfp);
router.post('/admin/afp', requirePermission('rrhh:configuracion'), crearAfpPost);
router.get('/admin/afp/:id/editar', requirePermission('rrhh:configuracion'), formularioEditarAfp);
router.post('/admin/afp/:id', requirePermission('rrhh:configuracion'), actualizarAfpPost);

router.get('/admin/isapres', requirePermission('rrhh:configuracion'), listaIsapres);
router.get('/admin/isapres/nueva', requirePermission('rrhh:configuracion'), formularioCrearIsapre);
router.post('/admin/isapres', requirePermission('rrhh:configuracion'), crearIsaprePost);
router.get('/admin/isapres/:id/editar', requirePermission('rrhh:configuracion'), formularioEditarIsapre);
router.post('/admin/isapres/:id', requirePermission('rrhh:configuracion'), actualizarIsaprePost);

// ── Empleado individual ───────────────────────────────────────────────────────
router.get('/:id', requirePermission('rrhh:empleados'), detalle);
router.get('/:id/editar', requirePermission('rrhh:empleados'), formularioEditar);
router.post('/:id/editar', requirePermission('rrhh:empleados'), actualizar);

// ── Asistencia ───────────────────────────────────────────────────────────────
router.get('/:id/asistencia', requirePermission('rrhh:asistencia'), listaAsistencia);
router.get('/:id/asistencia/registrar', requirePermission('rrhh:asistencia'), formularioRegistrarAsistencia);
router.post('/:id/asistencia/registrar', requirePermission('rrhh:asistencia'), registrarAsistenciaPost);

// ── Liquidaciones por empleado ────────────────────────────────────────────────
router.get('/:id/liquidaciones', requirePermission('rrhh:liquidaciones'), listaLiquidacionesEmpleado);
router.get('/:id/liquidaciones/generar', requirePermission('rrhh:liquidaciones'), formularioGenerarLiquidacion);
router.post('/:id/liquidaciones/generar', requirePermission('rrhh:liquidaciones'), generarLiquidacionPost);

export default router;
