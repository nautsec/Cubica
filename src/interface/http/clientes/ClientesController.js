import { CrearCliente } from '../../../application/clientes/CrearCliente.js';
import { ListarClientes } from '../../../application/clientes/ListarClientes.js';
import { ObtenerCliente } from '../../../application/clientes/ObtenerCliente.js';
import { ActualizarCliente } from '../../../application/clientes/ActualizarCliente.js';
import { EliminarCliente } from '../../../application/clientes/EliminarCliente.js';
import { SequelizeClienteRepository } from '../../../infrastructure/repositories/SequelizeClienteRepository.js';
import { SequelizeFacturaRepository } from '../../../infrastructure/repositories/SequelizeFacturaRepository.js';
import { SequelizeProyectoRepository } from '../../../infrastructure/repositories/SequelizeProyectoRepository.js';

const repo = new SequelizeClienteRepository();
const facturaRepo = new SequelizeFacturaRepository();
const proyectoRepo = new SequelizeProyectoRepository();
const listarClientes = new ListarClientes(repo);
const crearCliente = new CrearCliente(repo);
const obtenerCliente = new ObtenerCliente(repo, facturaRepo, proyectoRepo);
const actualizarCliente = new ActualizarCliente(repo);
const eliminarCliente = new EliminarCliente(repo);

const BREADCRUMB_BASE = [{ label: 'Dashboard', href: '/dashboard' }, { label: 'Clientes', href: '/clientes' }];
const EXTRA_CSS = ['/css/clientes.css'];

export const lista = async (req, res) => {
  const { estado, tipo } = req.query;
  const clientes = await listarClientes.ejecutar({ estado, tipo });

  const resumen = {
    total: clientes.length,
    activos: clientes.filter((c) => c.estado === 'activo').length,
    inactivos: clientes.filter((c) => c.estado === 'inactivo').length,
    personasNaturales: clientes.filter((c) => c.tipo === 'persona_natural').length,
    personasJuridicas: clientes.filter((c) => c.tipo === 'persona_juridica').length,
  };

  res.render('clientes/lista', {
    title: 'Clientes',
    extraCss: EXTRA_CSS,
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Listado', href: '/clientes' }],
    clientes,
    resumen,
    filtroEstado: estado ?? '',
    filtroTipo: tipo ?? '',
  });
};

export const formularioCrear = (_req, res) => {
  res.render('clientes/crear', {
    title: 'Nuevo Cliente',
    extraCss: EXTRA_CSS,
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Nuevo cliente', href: '/clientes/nuevo' }],
    errores: [],
  });
};

export const crear = async (req, res) => {
  const { nombre, rut, tipo, giro, email, telefono, direccion, comuna, contacto, notas, codigo } = req.body;

  const dto = {
    codigo: codigo || `CLI-${Date.now()}`,
    nombre,
    rut: rut || null,
    tipo,
    giro: giro || null,
    email: email || null,
    telefono: telefono || null,
    direccion: direccion || null,
    comuna: comuna || null,
    contacto: contacto || null,
    notas: notas || null,
  };

  await crearCliente.ejecutar(dto);
  res.redirect('/clientes');
};

export const detalle = async (req, res) => {
  const resultado = await obtenerCliente.ejecutar(req.params.id);
  if (!resultado) {
    return res.status(404).render('404', { title: 'Cliente no encontrado', breadcrumb: BREADCRUMB_BASE });
  }
  const { cliente, facturas, proyectos } = resultado;
  res.render('clientes/detalle', {
    title: `Cliente ${cliente.nombre}`,
    extraCss: EXTRA_CSS,
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Listado', href: '/clientes' },
      { label: cliente.nombre, href: `/clientes/${cliente.id}` },
    ],
    cliente,
    facturas,
    proyectos,
  });
};

export const formularioEditar = async (req, res) => {
  const resultado = await obtenerCliente.ejecutar(req.params.id);
  if (!resultado) {
    return res.status(404).render('404', { title: 'Cliente no encontrado', breadcrumb: BREADCRUMB_BASE });
  }
  const { cliente } = resultado;
  res.render('clientes/editar', {
    title: `Editar ${cliente.nombre}`,
    extraCss: EXTRA_CSS,
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Listado', href: '/clientes' },
      { label: cliente.nombre, href: `/clientes/${cliente.id}` },
      { label: 'Editar', href: `/clientes/${cliente.id}/editar` },
    ],
    cliente,
    errores: [],
  });
};

export const actualizar = async (req, res) => {
  const { nombre, rut, tipo, giro, email, telefono, direccion, comuna, contacto, estado, notas } = req.body;

  await actualizarCliente.ejecutar(req.params.id, {
    nombre,
    rut: rut || null,
    tipo,
    giro: giro || null,
    email: email || null,
    telefono: telefono || null,
    direccion: direccion || null,
    comuna: comuna || null,
    contacto: contacto || null,
    estado,
    notas: notas || null,
  });

  res.redirect(`/clientes/${req.params.id}`);
};

export const eliminar = async (req, res) => {
  const { accion } = await eliminarCliente.ejecutar(req.params.id);
  res.redirect(`/clientes?msg=${accion}`);
};
