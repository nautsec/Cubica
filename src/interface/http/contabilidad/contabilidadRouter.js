import { Router } from 'express';
import {
  planCuentas,
  formularioCrearCuenta,
  crearCuentaHandler,
  libroDiario,
  formularioCrearAsiento,
  crearAsientoHandler,
  libroMayor,
  balanceComprobacion,
  seedHandler,
  estadoResultados,
  balanceGeneral,
  cuentasPorCobrar,
  cuentasPorPagar,
  declaracionIVA,
  activosFijos,
  formularioCrearActivoFijo,
  crearActivoFijoHandler,
  detalleActivoFijo,
  registrarDepreciacionHandler,
  formularioCierre,
  ejecutarCierre,
} from './ContabilidadController.js';
import { requireRol } from '../middleware/authMiddleware.js';

const router = Router();

// Todo el módulo de contabilidad requiere al menos rol contador
router.use(requireRol('administracion', 'contador'));

// Plan de Cuentas
router.get('/', (_req, res) => res.redirect('/contabilidad/cuentas'));
router.get('/cuentas', planCuentas);
router.get('/cuentas/nueva', formularioCrearCuenta);
router.post('/cuentas', crearCuentaHandler);

// Libro Diario
router.get('/libro-diario', libroDiario);
router.get('/asientos/nuevo', formularioCrearAsiento);
router.post('/asientos', crearAsientoHandler);

// Libro Mayor
router.get('/libro-mayor', libroMayor);

// Balance de Comprobación
router.get('/balance', balanceComprobacion);

// Estado de Resultados
router.get('/estado-resultados', estadoResultados);

// Balance General
router.get('/balance-general', balanceGeneral);

// Cuentas por Cobrar
router.get('/cuentas-por-cobrar', cuentasPorCobrar);

// Cuentas por Pagar
router.get('/cuentas-por-pagar', cuentasPorPagar);

// Declaración IVA F29
router.get('/declaracion-iva', declaracionIVA);

// Activos Fijos
router.get('/activos-fijos', activosFijos);
router.get('/activos-fijos/nuevo', formularioCrearActivoFijo);
router.post('/activos-fijos', crearActivoFijoHandler);
router.get('/activos-fijos/:id', detalleActivoFijo);
router.post('/activos-fijos/:id/depreciacion', registrarDepreciacionHandler);

// Cierre de Ejercicio
router.get('/cierre', requireRol('administracion', 'contabilidad'), formularioCierre);
router.post('/cierre', requireRol('administracion', 'contabilidad'), ejecutarCierre);

// Seed Plan de Cuentas SII — solo admin
router.post('/seed', requireRol('administracion'), seedHandler);

export default router;
