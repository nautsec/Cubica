import { Router } from 'express';
import {
  lista,
  formularioCrear,
  crear,
  sincronizar,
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
import { requirePermission } from '../middleware/authMiddleware.js';

const router = Router();

// ---- Clientes ----
router.get('/', requirePermission('ventas:ver'), lista);
router.get('/sincronizar', requirePermission('ventas:gestionar'), sincronizar);
router.get('/nuevo', requirePermission('ventas:gestionar'), formularioCrear);
router.post('/nuevo', requirePermission('ventas:gestionar'), crear);

// ---- Oportunidades (antes que /:id para no capturar "oportunidades" como id) ----
router.get('/oportunidades', requirePermission('ventas:ver'), listaOportunidades);
router.get('/oportunidades/nueva', requirePermission('ventas:gestionar'), formularioCrearOportunidad);
router.post('/oportunidades', requirePermission('ventas:gestionar'), crearOportunidadHandler);
router.post('/oportunidades/:id', requirePermission('ventas:gestionar'), actualizarOportunidadHandler);
router.post('/oportunidades/:id/etapa', requirePermission('ventas:gestionar'), cambiarEtapaHandler);

// ---- Cotizaciones ----
router.get('/cotizaciones', requirePermission('ventas:ver'), listaCotizaciones);
router.get('/cotizaciones/crear', requirePermission('ventas:gestionar'), formularioCrearCotizacion);
router.post('/cotizaciones', requirePermission('ventas:gestionar'), crearCotizacionHandler);
router.get('/cotizaciones/:id', requirePermission('ventas:ver'), detalleCotizacion);
router.get('/cotizaciones/:id/imprimir', requirePermission('ventas:imprimir'), imprimirCotizacion);
router.post('/cotizaciones/:id/estado', requirePermission('ventas:gestionar'), cambiarEstadoCotizacionHandler);
router.post('/cotizaciones/:id/convertir', requirePermission('ventas:gestionar'), convertirCotizacion);

// ---- Detalle cliente (al final para no capturar rutas anteriores) ----
router.get('/:id', requirePermission('ventas:ver'), detalle);
router.get('/:id/editar', requirePermission('ventas:gestionar'), formularioEditar);
router.post('/:id/editar', requirePermission('ventas:gestionar'), actualizar);
router.post('/:id/eliminar', requirePermission('ventas:gestionar'), eliminar);

export default router;
