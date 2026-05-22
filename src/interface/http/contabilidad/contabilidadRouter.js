import { Router } from 'express';
import {
  planCuentas,
  formularioCrearCuenta,
  crearCuentaHandler,
  libroDiario,
  exportarLibroDiarioExcel,
  exportarLibroDiarioPdf,
  formularioCrearAsiento,
  crearAsientoHandler,
  libroMayor,
  balanceComprobacion,
  exportarBalanceExcel,
  exportarBalancePdf,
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
import { requirePermission } from '../middleware/authMiddleware.js';

const router = Router();

// Plan de Cuentas
router.get('/', (_req, res) => res.redirect('/contabilidad/cuentas'));
router.get('/cuentas', requirePermission('contabilidad:ver'), planCuentas);
router.get('/cuentas/nueva', requirePermission('contabilidad:asientos'), formularioCrearCuenta);
router.post('/cuentas', requirePermission('contabilidad:asientos'), crearCuentaHandler);

// Libro Diario
router.get('/libro-diario', requirePermission('contabilidad:ver'), libroDiario);
router.get('/libro-diario/exportar/excel', requirePermission('contabilidad:ver'), exportarLibroDiarioExcel);
router.get('/libro-diario/exportar/pdf', requirePermission('contabilidad:ver'), exportarLibroDiarioPdf);
router.get('/asientos/nuevo', requirePermission('contabilidad:asientos'), formularioCrearAsiento);
router.post('/asientos', requirePermission('contabilidad:asientos'), crearAsientoHandler);

// Libro Mayor
router.get('/libro-mayor', requirePermission('contabilidad:ver'), libroMayor);

// Balances y Reportes
router.get('/balance', requirePermission('contabilidad:ver'), balanceComprobacion);
router.get('/balance/exportar/excel', requirePermission('contabilidad:ver'), exportarBalanceExcel);
router.get('/balance/exportar/pdf', requirePermission('contabilidad:ver'), exportarBalancePdf);
router.get('/estado-resultados', requirePermission('contabilidad:ver'), estadoResultados);
router.get('/balance-general', requirePermission('contabilidad:ver'), balanceGeneral);
router.get('/cuentas-por-cobrar', requirePermission('contabilidad:ver'), cuentasPorCobrar);
router.get('/cuentas-por-pagar', requirePermission('contabilidad:ver'), cuentasPorPagar);

// Declaración IVA F29
router.get('/declaracion-iva', requirePermission('contabilidad:ver'), declaracionIVA);

// Activos Fijos
router.get('/activos-fijos', requirePermission('contabilidad:ver'), activosFijos);
router.get('/activos-fijos/nuevo', requirePermission('contabilidad:asientos'), formularioCrearActivoFijo);
router.post('/activos-fijos', requirePermission('contabilidad:asientos'), crearActivoFijoHandler);
router.get('/activos-fijos/:id', requirePermission('contabilidad:ver'), detalleActivoFijo);
router.post('/activos-fijos/:id/depreciacion', requirePermission('contabilidad:asientos'), registrarDepreciacionHandler);

// Cierre de Ejercicio
router.get('/cierre', requirePermission('admin:configuracion'), formularioCierre);
router.post('/cierre', requirePermission('admin:configuracion'), ejecutarCierre);

// Seed Plan de Cuentas SII — solo admin técnico
router.post('/seed', requirePermission('admin:configuracion'), seedHandler);

export default router;
