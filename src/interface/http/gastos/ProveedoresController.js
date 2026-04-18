import { SequelizeProveedorRepository } from '../../../infrastructure/repositories/SequelizeProveedorRepository.js';
import { ListarProveedores } from '../../../application/gastos/ListarProveedores.js';
import { CrearProveedor } from '../../../application/gastos/CrearProveedor.js';
import { ObtenerProveedor } from '../../../application/gastos/ObtenerProveedor.js';
import { ActualizarProveedor } from '../../../application/gastos/ActualizarProveedor.js';

const proveedorRepo = new SequelizeProveedorRepository();
const listarProveedores = new ListarProveedores(proveedorRepo);
const crearProveedor = new CrearProveedor(proveedorRepo);
const obtenerProveedor = new ObtenerProveedor(proveedorRepo);
const actualizarProveedor = new ActualizarProveedor(proveedorRepo);

const BREADCRUMB_BASE = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Proveedores', href: '/proveedores' },
];
const EXTRA_CSS = ['/css/gastos.css'];

// ── Lista ──────────────────────────────────────────────────────────────────────
export const lista = async (req, res) => {
  const { busqueda, activo } = req.query;
  const filtros = {};
  if (busqueda) filtros.busqueda = busqueda;
  if (activo !== undefined) filtros.activo = activo === 'true';

  const proveedores = await listarProveedores.ejecutar(filtros);

  res.render('gastos/proveedores/lista', {
    title: 'Proveedores',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Listado', href: '/proveedores' }],
    extraCss: EXTRA_CSS,
    proveedores,
    filtros: { busqueda, activo },
  });
};

// ── Formulario crear ───────────────────────────────────────────────────────────
export const formularioCrear = (_req, res) => {
  res.render('gastos/proveedores/crear', {
    title: 'Nuevo Proveedor',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Nuevo Proveedor', href: '/proveedores/nuevo' }],
    extraCss: EXTRA_CSS,
    proveedor: null,
    errores: [],
  });
};

export const crear = async (req, res) => {
  const {
    rut, razonSocial, nombreFantasia, giro, tipoPersona,
    email, telefono, sitioWeb, direccion, comuna, ciudad, region,
    condicionPago, notas,
  } = req.body;

  try {
    await crearProveedor.ejecutar({
      rut,
      razonSocial,
      nombreFantasia: nombreFantasia || null,
      giro: giro || null,
      tipoPersona: tipoPersona || 'persona_juridica',
      email: email || null,
      telefono: telefono || null,
      sitioWeb: sitioWeb || null,
      direccion: direccion || null,
      comuna: comuna || null,
      ciudad: ciudad || null,
      region: region || null,
      condicionPago: condicionPago ? Number(condicionPago) : 30,
      notas: notas || null,
    });
    res.redirect('/proveedores');
  } catch (err) {
    res.render('gastos/proveedores/crear', {
      title: 'Nuevo Proveedor',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Nuevo Proveedor', href: '/proveedores/nuevo' }],
      extraCss: EXTRA_CSS,
      proveedor: req.body,
      errores: [err.message],
    });
  }
};

// ── Detalle / edición ──────────────────────────────────────────────────────────
export const detalle = async (req, res) => {
  const proveedor = await obtenerProveedor.ejecutar(req.params.id);
  res.render('gastos/proveedores/detalle', {
    title: proveedor.razonSocial,
    breadcrumb: [...BREADCRUMB_BASE, { label: proveedor.razonSocial, href: `/proveedores/${proveedor.id}` }],
    extraCss: EXTRA_CSS,
    proveedor,
    errores: [],
  });
};

export const actualizar = async (req, res) => {
  const { id } = req.params;
  const {
    razonSocial, nombreFantasia, giro, tipoPersona,
    email, telefono, sitioWeb, direccion, comuna, ciudad, region,
    condicionPago, activo, notas,
  } = req.body;

  try {
    await actualizarProveedor.ejecutar(Number(id), {
      razonSocial,
      nombreFantasia: nombreFantasia || null,
      giro: giro || null,
      tipoPersona: tipoPersona || 'persona_juridica',
      email: email || null,
      telefono: telefono || null,
      sitioWeb: sitioWeb || null,
      direccion: direccion || null,
      comuna: comuna || null,
      ciudad: ciudad || null,
      region: region || null,
      condicionPago: condicionPago ? Number(condicionPago) : 30,
      activo: activo === 'true',
      notas: notas || null,
    });
    res.redirect(`/proveedores/${id}`);
  } catch (err) {
    const proveedor = await obtenerProveedor.ejecutar(Number(id));
    res.render('gastos/proveedores/detalle', {
      title: proveedor.razonSocial,
      breadcrumb: [...BREADCRUMB_BASE, { label: proveedor.razonSocial, href: `/proveedores/${id}` }],
      extraCss: EXTRA_CSS,
      proveedor: { ...proveedor, ...req.body, id },
      errores: [err.message],
    });
  }
};
