import { Router } from 'express';
import {
  lista,
  formularioCrear,
  crear,
  detalle,
  formularioEditar,
  actualizar,
  eliminar,
  listaOportunidades,
  formularioCrearOportunidad,
  crearOportunidadHandler,
  actualizarOportunidadHandler,
  cambiarEtapaHandler,
  listaCotizaciones,
  formularioCrearCotizacion,
  crearCotizacionHandler,
  detalleCotizacion,
  cambiarEstadoCotizacionHandler,
  convertirCotizacion,
  imprimirCotizacion,
} from './ClientesController.js';
import { requireRol } from '../middleware/authMiddleware.js';

const router = Router();

// ---- Clientes ----
router.get('/', lista);
router.get('/nuevo', requireRol('administracion', 'comercial'), formularioCrear);
router.post('/nuevo', requireRol('administracion', 'comercial'), crear);

// ---- Oportunidades (antes que /:id para no capturar "oportunidades" como id) ----
router.get('/oportunidades', listaOportunidades);
router.get('/oportunidades/nueva', requireRol('administracion', 'comercial'), formularioCrearOportunidad);
router.post('/oportunidades', requireRol('administracion', 'comercial'), crearOportunidadHandler);
router.post('/oportunidades/:id', requireRol('administracion', 'comercial'), actualizarOportunidadHandler);
router.post('/oportunidades/:id/etapa', requireRol('administracion', 'comercial'), cambiarEtapaHandler);

// ---- Cotizaciones ----
router.get('/cotizaciones', listaCotizaciones);
router.get('/cotizaciones/crear', requireRol('administracion', 'comercial'), formularioCrearCotizacion);
router.post('/cotizaciones', requireRol('administracion', 'comercial'), crearCotizacionHandler);
router.get('/cotizaciones/:id', detalleCotizacion);
router.get('/cotizaciones/:id/imprimir', imprimirCotizacion);
router.post('/cotizaciones/:id/estado', requireRol('administracion', 'comercial'), cambiarEstadoCotizacionHandler);
router.post('/cotizaciones/:id/convertir', requireRol('administracion', 'comercial'), convertirCotizacion);

// ---- Detalle cliente (al final para no capturar rutas anteriores) ----
router.get('/:id', detalle);
router.get('/:id/editar', requireRol('administracion', 'comercial'), formularioEditar);
router.post('/:id/editar', requireRol('administracion', 'comercial'), actualizar);
router.post('/:id/eliminar', requireRol('administracion'), eliminar);

export default router;
