import { Router } from 'express';
import { requireApiKey, requirePermiso } from '../../middleware/apiKeyMiddleware.js';

// Repositorios
import { SequelizeClienteRepository } from '../../../../infrastructure/repositories/SequelizeClienteRepository.js';
import { SequelizeFacturaRepository } from '../../../../infrastructure/repositories/SequelizeFacturaRepository.js';
import { SequelizeProyectoRepository } from '../../../../infrastructure/repositories/SequelizeProyectoRepository.js';
import { SequelizeProductoRepository } from '../../../../infrastructure/repositories/SequelizeProductoRepository.js';
import { SequelizeCotizacionRepository } from '../../../../infrastructure/repositories/SequelizeCotizacionRepository.js';
import { SequelizeGastoRepository } from '../../../../infrastructure/repositories/SequelizeGastoRepository.js';
import { SequelizeEmpleadoRepository } from '../../../../infrastructure/repositories/SequelizeEmpleadoRepository.js';
import { SequelizeAsistenciaRepository } from '../../../../infrastructure/repositories/SequelizeAsistenciaRepository.js';

// Casos de uso
import { ListarClientes } from '../../../../application/clientes/ListarClientes.js';
import { ObtenerCliente } from '../../../../application/clientes/ObtenerCliente.js';
import { ListarFacturas } from '../../../../application/facturacion/ListarFacturas.js';
import { ListarCotizaciones } from '../../../../application/clientes/ListarCotizaciones.js';
import { ListarEmpleados } from '../../../../application/rrhh/ListarEmpleados.js';
import { ObtenerEmpleado } from '../../../../application/rrhh/ObtenerEmpleado.js';
import { RegistrarAsistencia } from '../../../../application/rrhh/RegistrarAsistencia.js';
import { ListarAsistencia } from '../../../../application/rrhh/ListarAsistencia.js';
import { TIPOS_ASISTENCIA } from '../../../../domain/rrhh/Asistencia.js';

const router = Router();

// Todos los endpoints de la API requieren autenticación por API Key
router.use(requireApiKey);

// ── Info ──────────────────────────────────────────────────────────────────────
/**
 * GET /api/v1
 * Información de la integración autenticada y permisos habilitados.
 */
router.get('/', (req, res) => {
  res.json({
    ok: true,
    integracion: {
      id: req.integracion.id,
      nombre: req.integracion.nombre,
      permisos: req.integracion.permisos,
    },
    version: 'v1',
    docs: '/api/v1/docs',
  });
});

// ── Clientes ──────────────────────────────────────────────────────────────────
const clienteRepo = new SequelizeClienteRepository();
const listarClientes = new ListarClientes(clienteRepo);
const obtenerCliente = new ObtenerCliente(clienteRepo);

/**
 * GET /api/v1/clientes
 * Lista todos los clientes. Soporta ?q=texto para buscar por nombre o RUT.
 */
router.get('/clientes', requirePermiso('clientes'), async (req, res) => {
  const clientes = await listarClientes.ejecutar();
  const q = req.query.q?.toLowerCase();
  const resultado = q
    ? clientes.filter((c) => c.nombre?.toLowerCase().includes(q) || c.rut?.includes(q))
    : clientes;
  res.json({ ok: true, total: resultado.length, data: resultado });
});

/**
 * GET /api/v1/clientes/:id
 */
router.get('/clientes/:id', requirePermiso('clientes'), async (req, res) => {
  const cliente = await obtenerCliente.ejecutar(Number(req.params.id));
  if (!cliente) return res.status(404).json({ ok: false, error: 'Cliente no encontrado.' });
  res.json({ ok: true, data: cliente });
});

// ── Facturas ──────────────────────────────────────────────────────────────────
const facturaRepo = new SequelizeFacturaRepository();
const listarFacturas = new ListarFacturas(facturaRepo);

/**
 * GET /api/v1/facturas
 * Lista facturas. Soporta ?estado=pendiente|pagado|vencido|anulado
 */
router.get('/facturas', requirePermiso('facturacion'), async (req, res) => {
  const { estado, clienteId } = req.query;
  const todas = await listarFacturas.ejecutar({});
  const filtradas = todas.filter((f) => {
    if (estado && f.estado !== estado) return false;
    if (clienteId && String(f.clienteId) !== String(clienteId)) return false;
    return true;
  });
  res.json({ ok: true, total: filtradas.length, data: filtradas });
});

// ── Cotizaciones ──────────────────────────────────────────────────────────────
const cotizacionRepo = new SequelizeCotizacionRepository();
const listarCotizaciones = new ListarCotizaciones(cotizacionRepo);

/**
 * GET /api/v1/cotizaciones
 * Lista cotizaciones. Soporta ?estado=borrador|enviada|aceptada|rechazada
 */
router.get('/cotizaciones', requirePermiso('clientes'), async (req, res) => {
  const todas = await listarCotizaciones.ejecutar();
  const { estado } = req.query;
  const filtradas = estado ? todas.filter((c) => c.estado === estado) : todas;
  res.json({ ok: true, total: filtradas.length, data: filtradas });
});

// ── Proyectos ─────────────────────────────────────────────────────────────────
const proyectoRepo = new SequelizeProyectoRepository();

/**
 * GET /api/v1/proyectos
 * Lista proyectos. Soporta ?estado=activo|completado|pausado
 */
router.get('/proyectos', requirePermiso('proyectos'), async (req, res) => {
  const todos = await proyectoRepo.listar();
  const { estado } = req.query;
  const filtrados = estado ? todos.filter((p) => p.estado === estado) : todos;
  res.json({ ok: true, total: filtrados.length, data: filtrados });
});

/**
 * GET /api/v1/proyectos/:id
 */
router.get('/proyectos/:id', requirePermiso('proyectos'), async (req, res) => {
  const proyecto = await proyectoRepo.buscarPorId(Number(req.params.id));
  if (!proyecto) return res.status(404).json({ ok: false, error: 'Proyecto no encontrado.' });
  res.json({ ok: true, data: proyecto });
});

// ── Inventario ────────────────────────────────────────────────────────────────
const productoRepo = new SequelizeProductoRepository();

/**
 * GET /api/v1/inventario
 * Lista productos/ítems de inventario. Soporta ?q=texto
 */
router.get('/inventario', requirePermiso('inventario'), async (req, res) => {
  const todos = await productoRepo.listar();
  const q = req.query.q?.toLowerCase();
  const filtrados = q ? todos.filter((p) => p.nombre?.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q)) : todos;
  res.json({ ok: true, total: filtrados.length, data: filtrados });
});

// ── Gastos ────────────────────────────────────────────────────────────────────
const gastoRepo = new SequelizeGastoRepository();

/**
 * GET /api/v1/gastos
 * Lista gastos. Soporta ?origen=manual|sii
 */
router.get('/gastos', requirePermiso('gastos'), async (req, res) => {
  const todos = await gastoRepo.listar();
  const { origen } = req.query;
  const filtrados = origen ? todos.filter((g) => g.origen === origen) : todos;
  res.json({ ok: true, total: filtrados.length, data: filtrados });
});

// ── RRHH ──────────────────────────────────────────────────────────────────────
const empleadoRepo = new SequelizeEmpleadoRepository();
const asistenciaRepo = new SequelizeAsistenciaRepository();
const listarEmpleados = new ListarEmpleados(empleadoRepo);
const obtenerEmpleado = new ObtenerEmpleado(empleadoRepo);
const registrarAsistencia = new RegistrarAsistencia(asistenciaRepo, empleadoRepo);
const listarAsistenciaApi = new ListarAsistencia(asistenciaRepo);

/**
 * GET /api/v1/rrhh/colaboradores
 * Lista colaboradores activos. Soporta ?q=nombre, ?departamento=texto
 */
router.get('/rrhh/colaboradores', requirePermiso('rrhh'), async (req, res) => {
  const { q, departamento } = req.query;
  const todos = await listarEmpleados.ejecutar({ departamento: departamento || null });
  const activos = todos.filter((e) => (
    typeof e.estaActivo === 'function' ? e.estaActivo() : e.estado === 'activo'
  ));
  const resultado = q
    ? activos.filter((e) => {
      const nombre = `${e.nombre ?? ''} ${e.apellidoPaterno ?? ''} ${e.apellidoMaterno ?? ''}`.toLowerCase();
      return nombre.includes(q.toLowerCase()) || e.rut?.includes(q);
    })
    : activos;
  res.json({
    ok: true,
    total: resultado.length,
    data: resultado.map((e) => ({
      id: e.id,
      nombre: e.nombre,
      apellidoPaterno: e.apellidoPaterno,
      apellidoMaterno: e.apellidoMaterno,
      rut: e.rut,
      cargo: e.cargo,
      departamento: e.departamento,
      email: e.email,
    })),
  });
});

/**
 * GET /api/v1/rrhh/colaboradores/:id
 */
router.get('/rrhh/colaboradores/:id', requirePermiso('rrhh'), async (req, res) => {
  const empleado = await obtenerEmpleado.ejecutar(Number(req.params.id));
  if (!empleado) return res.status(404).json({ ok: false, error: 'Colaborador no encontrado.' });
  res.json({ ok: true, data: empleado });
});

/**
 * POST /api/v1/rrhh/asistencia
 * Registra un evento de asistencia desde un sistema externo.
 * Body: { empleadoId, fecha, tipo, horasExtra?, observaciones? }
 * Soporta envío masivo con array: { registros: [...] }
 */
router.post('/rrhh/asistencia', requirePermiso('rrhh'), async (req, res) => {
  const errores = [];
  const guardados = [];

  // Normalizar: acepta objeto único o array en req.body.registros
  const items = Array.isArray(req.body.registros)
    ? req.body.registros
    : [req.body];

  for (const item of items) {
    const { empleadoId, fecha, tipo, horasExtra, observaciones } = item;

    if (!empleadoId || !fecha) {
      errores.push({ empleadoId, fecha, error: 'empleadoId y fecha son requeridos.' });
      continue;
    }
    if (tipo && !TIPOS_ASISTENCIA.includes(tipo)) {
      errores.push({ empleadoId, fecha, error: `Tipo inválido: "${tipo}". Valores permitidos: ${TIPOS_ASISTENCIA.join(', ')}` });
      continue;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
      errores.push({ empleadoId, fecha, error: 'Formato de fecha inválido. Use YYYY-MM-DD.' });
      continue;
    }

    try {
      const registro = await registrarAsistencia.ejecutar({
        empleadoId: Number(empleadoId),
        fecha,
        tipo: tipo ?? 'presente',
        horasExtra: Number(horasExtra ?? 0),
        observaciones: observaciones ?? null,
      });
      guardados.push({ empleadoId: registro.empleadoId, fecha: registro.fecha, tipo: registro.tipo });
    } catch (err) {
      errores.push({ empleadoId, fecha, error: err.message });
    }
  }

  const status = errores.length > 0 && guardados.length === 0 ? 422 : 200;
  res.status(status).json({
    ok: errores.length === 0,
    guardados,
    errores,
  });
});

/**
 * GET /api/v1/rrhh/asistencia
 * Lista registros de asistencia. Soporta ?empleadoId=, ?periodo=AAAAMM
 */
router.get('/rrhh/asistencia', requirePermiso('rrhh'), async (req, res) => {
  const { empleadoId, periodo } = req.query;
  const registros = await listarAsistenciaApi.ejecutar({
    empleadoId: empleadoId ? Number(empleadoId) : null,
    periodo: periodo || null,
  });
  res.json({ ok: true, total: registros.length, data: registros });
});

// ── Error handler para la API ─────────────────────────────────────────────────
router.use((err, _req, res, _next) => {
  console.error('[API v1 Error]', err);
  res.status(500).json({ ok: false, error: 'Error interno del servidor.' });
});

export default router;
