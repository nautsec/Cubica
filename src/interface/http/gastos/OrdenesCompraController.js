import { SequelizeOrdenCompraRepository } from '../../../infrastructure/repositories/SequelizeOrdenCompraRepository.js';
import { SequelizeProveedorRepository } from '../../../infrastructure/repositories/SequelizeProveedorRepository.js';
import { SequelizeProyectoRepository } from '../../../infrastructure/repositories/SequelizeProyectoRepository.js';
import { ListarOrdenesCompra } from '../../../application/gastos/ListarOrdenesCompra.js';
import { CrearOrdenCompra } from '../../../application/gastos/CrearOrdenCompra.js';
import { ObtenerOrdenCompra } from '../../../application/gastos/ObtenerOrdenCompra.js';
import { CambiarEstadoOrdenCompra } from '../../../application/gastos/CambiarEstadoOrdenCompra.js';
import { ListarProveedores } from '../../../application/gastos/ListarProveedores.js';
import { ListarProyectos } from '../../../application/proyectos/ListarProyectos.js';

const ordenRepo = new SequelizeOrdenCompraRepository();
const proveedorRepo = new SequelizeProveedorRepository();
const proyectoRepo = new SequelizeProyectoRepository();

const listarOrdenes = new ListarOrdenesCompra(ordenRepo);
const crearOrden = new CrearOrdenCompra(ordenRepo, proveedorRepo);
const obtenerOrden = new ObtenerOrdenCompra(ordenRepo);
const cambiarEstado = new CambiarEstadoOrdenCompra(ordenRepo);
const listarProveedores = new ListarProveedores(proveedorRepo);
const listarProyectos = new ListarProyectos(proyectoRepo);

const BREADCRUMB_BASE = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Órdenes de Compra', href: '/ordenes-compra' },
];
const EXTRA_CSS = ['/css/gastos.css'];

// ── Lista ──────────────────────────────────────────────────────────────────────
export const lista = async (req, res) => {
  const { estado, proveedorId, proyectoId } = req.query;
  const ordenes = await listarOrdenes.ejecutar({
    estado: estado || undefined,
    proveedorId: proveedorId ? Number(proveedorId) : undefined,
    proyectoId: proyectoId ? Number(proyectoId) : undefined,
  });

  res.render('gastos/ordenes-compra/lista', {
    title: 'Órdenes de Compra',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Listado', href: '/ordenes-compra' }],
    extraCss: EXTRA_CSS,
    ordenes,
    filtros: { estado, proveedorId, proyectoId },
  });
};

// ── Formulario crear ───────────────────────────────────────────────────────────
export const formularioCrear = async (_req, res) => {
  const [proveedores, proyectos] = await Promise.all([
    listarProveedores.ejecutar({ activo: true }),
    listarProyectos.ejecutar({}),
  ]);
  res.render('gastos/ordenes-compra/crear', {
    title: 'Nueva Orden de Compra',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Nueva Orden', href: '/ordenes-compra/nuevo' }],
    extraCss: EXTRA_CSS,
    proveedores,
    proyectos,
    errores: [],
  });
};

export const crear = async (req, res) => {
  const {
    proveedorId, fechaEmision, fechaEntregaEsperada,
    descripcion, proyectoId, notas,
  } = req.body;

  // Parsear líneas del formulario (arrays: descripcion[], cantidad[], precioUnitario[])
  const descripciones = [].concat(req.body['lineas[descripcion]'] ?? []);
  const cantidades = [].concat(req.body['lineas[cantidad]'] ?? []);
  const precios = [].concat(req.body['lineas[precioUnitario]'] ?? []);

  const lineas = descripciones
    .map((desc, i) => ({
      descripcion: desc,
      cantidad: Number(cantidades[i] ?? 1),
      precioUnitario: Math.round(Number(precios[i] ?? 0)),
    }))
    .filter((l) => l.descripcion && l.precioUnitario > 0);

  try {
    const orden = await crearOrden.ejecutar({
      proveedorId: Number(proveedorId),
      fechaEmision,
      fechaEntregaEsperada: fechaEntregaEsperada || null,
      descripcion: descripcion || null,
      proyectoId: proyectoId ? Number(proyectoId) : null,
      notas: notas || null,
      lineas,
    });
    res.redirect(`/ordenes-compra/${orden.id}`);
  } catch (err) {
    const [proveedores, proyectos] = await Promise.all([
      listarProveedores.ejecutar({ activo: true }),
      listarProyectos.ejecutar({}),
    ]);
    res.render('gastos/ordenes-compra/crear', {
      title: 'Nueva Orden de Compra',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Nueva Orden', href: '/ordenes-compra/nuevo' }],
      extraCss: EXTRA_CSS,
      proveedores,
      proyectos,
      errores: [err.message],
    });
  }
};

// ── Detalle ────────────────────────────────────────────────────────────────────
export const detalle = async (req, res) => {
  const orden = await obtenerOrden.ejecutar(req.params.id);
  res.render('gastos/ordenes-compra/detalle', {
    title: `OC-${String(orden.numero).padStart(4, '0')}`,
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: `OC-${String(orden.numero).padStart(4, '0')}`, href: `/ordenes-compra/${orden.id}` },
    ],
    extraCss: EXTRA_CSS,
    orden,
  });
};

// ── Cambiar estado ─────────────────────────────────────────────────────────────
export const cambiarEstadoAction = async (req, res) => {
  const { id } = req.params;
  const { nuevoEstado } = req.body;

  try {
    await cambiarEstado.ejecutar(Number(id), nuevoEstado);
    res.redirect(`/ordenes-compra/${id}`);
  } catch (err) {
    const orden = await obtenerOrden.ejecutar(Number(id));
    res.render('gastos/ordenes-compra/detalle', {
      title: `OC-${String(orden.numero).padStart(4, '0')}`,
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: `OC-${String(orden.numero).padStart(4, '0')}`, href: `/ordenes-compra/${id}` },
      ],
      extraCss: EXTRA_CSS,
      orden,
      error: err.message,
    });
  }
};
