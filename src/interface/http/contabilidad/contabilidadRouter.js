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

// Seed Plan de Cuentas SII — solo admin
router.post('/seed', requireRol('administracion'), seedHandler);

export default router;
