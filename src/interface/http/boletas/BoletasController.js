import { CrearBoleta } from '../../../application/boletas/CrearBoleta.js';
import { ListarBoletas } from '../../../application/boletas/ListarBoletas.js';
import { ObtenerBoleta } from '../../../application/boletas/ObtenerBoleta.js';
import { AnularBoleta } from '../../../application/boletas/AnularBoleta.js';
import { SequelizeBoletaRepository } from '../../../infrastructure/repositories/SequelizeBoletaRepository.js';
import { SequelizeClienteRepository } from '../../../infrastructure/repositories/SequelizeClienteRepository.js';
import { ListarClientes } from '../../../application/clientes/ListarClientes.js';

const repo = new SequelizeBoletaRepository();
const clienteRepo = new SequelizeClienteRepository();
const listarBoletas = new ListarBoletas(repo);
const crearBoleta = new CrearBoleta(repo);
const obtenerBoleta = new ObtenerBoleta(repo);
const listarClientes = new ListarClientes(clienteRepo);

const BREADCRUMB_BASE = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Boletas', href: '/boletas' },
];

// ── Lista ────────────────────────────────────────────────────────────────────

export const lista = async (req, res) => {
  try {
    const { estado } = req.query;
    const boletas = await listarBoletas.ejecutar({ estado });

    const resumen = {
      total: boletas.length,
      emitidas: boletas.filter((b) => b.estado === 'pagado').length,
      anuladas: boletas.filter((b) => b.estado === 'anulado').length,
    };

    const boletasVm = boletas.map((b) => ({
      ...b,
      totalFormateado: b.calcularTotal().toLocaleString('es-CL', { minimumFractionDigits: 0 }),
    }));

    res.render('boletas/lista', {
      title: 'Boletas Electrónicas',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Listado', href: '/boletas' }],
      boletas: boletasVm,
      resumen,
      filtroEstado: estado ?? '',
    });
  } catch (err) {
    console.error('[boletas/lista]', err.message);
    res.status(500).render('error', { title: 'Error', mensaje: err.message });
  }
};

// ── Formulario crear ─────────────────────────────────────────────────────────

export const formularioCrear = async (_req, res) => {
  try {
    const clientes = await listarClientes.ejecutar({ estado: 'activo' });
    res.render('boletas/crear', {
      title: 'Nueva Boleta',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Nueva Boleta', href: '/boletas/nueva' }],
      clientes,
      errores: [],
    });
  } catch (err) {
    console.error('[boletas/formularioCrear]', err.message);
    res.redirect('/boletas');
  }
};

// ── Crear ────────────────────────────────────────────────────────────────────

export const crear = async (req, res) => {
  const { clienteId, clienteNombre, items, notas } = req.body;

  // Parsear items enviados como campos indexados: items[0][descripcion], etc.
  const itemsArray = Array.isArray(items)
    ? items
    : Object.values(items ?? {}).map((i) => ({
      descripcion: i.descripcion,
      cantidad: Number(i.cantidad),
      precioUnitario: Number(i.precioUnitario),
    }));

  const _renderForm = async (errores) => {
    const clientes = await listarClientes.ejecutar({ estado: 'activo' });
    return res.status(400).render('boletas/crear', {
      title: 'Nueva Boleta',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Nueva Boleta', href: '/boletas/nueva' }],
      clientes,
      errores,
    });
  };

  if (!itemsArray.length) return _renderForm(['Debe agregar al menos un concepto.']);

  try {
    await crearBoleta.ejecutar({
      clienteId: clienteId ? Number(clienteId) : null,
      clienteNombre: clienteNombre?.trim() || 'Consumidor Final',
      items: itemsArray,
      notas: notas?.trim() || null,
    });
    res.redirect('/boletas?ok=creada');
  } catch (err) {
    console.error('[boletas/crear]', err.message);
    await _renderForm([err.message]);
  }
};

// ── Detalle ──────────────────────────────────────────────────────────────────

export const detalle = async (req, res) => {
  try {
    const boleta = await obtenerBoleta.ejecutar(req.params.id);

    const netoFormateado = boleta.calcularNeto().toLocaleString('es-CL', { minimumFractionDigits: 0 });
    const ivaFormateado = boleta.calcularIva().toLocaleString('es-CL', { minimumFractionDigits: 0 });
    const totalFormateado = boleta.calcularTotal().toLocaleString('es-CL', { minimumFractionDigits: 0 });

    const itemsVm = boleta.items.map((item) => ({
      ...item,
      precioUnitarioFormateado: Number(item.precioUnitario).toLocaleString('es-CL', { minimumFractionDigits: 0 }),
      importeFormateado: (item.cantidad * item.precioUnitario).toLocaleString('es-CL', { minimumFractionDigits: 0 }),
    }));

    res.render('boletas/detalle', {
      title: `Boleta ${boleta.numero}`,
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: 'Listado', href: '/boletas' },
        { label: boleta.numero, href: `/boletas/${boleta.id}` },
      ],
      boleta,
      netoFormateado,
      ivaFormateado,
      totalFormateado,
      itemsVm,
      query: req.query,
    });
  } catch (err) {
    console.error('[boletas/detalle]', err.message);
    res.status(404).render('404', { title: 'Boleta no encontrada' });
  }
};

// ── Anular ───────────────────────────────────────────────────────────────────

export const anular = async (req, res) => {
  try {
    const uc = new AnularBoleta(repo);
    await uc.ejecutar(req.params.id);
    res.redirect(`/boletas/${req.params.id}?ok=anulada`);
  } catch (err) {
    console.error('[boletas/anular]', err.message);
    res.redirect(`/boletas/${req.params.id}?error=${encodeURIComponent(err.message)}`);
  }
};
