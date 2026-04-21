import { CrearCliente } from '../../../application/clientes/CrearCliente.js';
import { ListarClientes } from '../../../application/clientes/ListarClientes.js';
import { ObtenerCliente } from '../../../application/clientes/ObtenerCliente.js';
import { ActualizarCliente } from '../../../application/clientes/ActualizarCliente.js';
import { EliminarCliente } from '../../../application/clientes/EliminarCliente.js';
import { CrearOportunidad } from '../../../application/clientes/CrearOportunidad.js';
import { ActualizarOportunidad } from '../../../application/clientes/ActualizarOportunidad.js';
import { ListarOportunidades } from '../../../application/clientes/ListarOportunidades.js';
import { CambiarEtapaOportunidad } from '../../../application/clientes/CambiarEtapaOportunidad.js';
import { CrearCotizacion } from '../../../application/clientes/CrearCotizacion.js';
import { ActualizarCotizacion } from '../../../application/clientes/ActualizarCotizacion.js';
import { ListarCotizaciones } from '../../../application/clientes/ListarCotizaciones.js';
import { ObtenerCotizacion } from '../../../application/clientes/ObtenerCotizacion.js';
import { CambiarEstadoCotizacion } from '../../../application/clientes/CambiarEstadoCotizacion.js';
import { ConvertirCotizacionAFactura } from '../../../application/clientes/ConvertirCotizacionAFactura.js';
import { SequelizeClienteRepository } from '../../../infrastructure/repositories/SequelizeClienteRepository.js';
import { SequelizeFacturaRepository } from '../../../infrastructure/repositories/SequelizeFacturaRepository.js';
import { SequelizeProyectoRepository } from '../../../infrastructure/repositories/SequelizeProyectoRepository.js';
import { SequelizeOportunidadRepository } from '../../../infrastructure/repositories/SequelizeOportunidadRepository.js';
import { SequelizeCotizacionRepository } from '../../../infrastructure/repositories/SequelizeCotizacionRepository.js';

const repo = new SequelizeClienteRepository();
const facturaRepo = new SequelizeFacturaRepository();
const proyectoRepo = new SequelizeProyectoRepository();
const oportunidadRepo = new SequelizeOportunidadRepository();
const cotizacionRepo = new SequelizeCotizacionRepository();

const listarClientes = new ListarClientes(repo);
const crearCliente = new CrearCliente(repo);
const obtenerCliente = new ObtenerCliente(repo, facturaRepo, proyectoRepo);
const actualizarCliente = new ActualizarCliente(repo);
const eliminarCliente = new EliminarCliente(repo, facturaRepo, proyectoRepo);

const crearOportunidad = new CrearOportunidad(oportunidadRepo, repo);
const actualizarOportunidad = new ActualizarOportunidad(oportunidadRepo);
const listarOportunidades = new ListarOportunidades(oportunidadRepo);
const cambiarEtapaOportunidad = new CambiarEtapaOportunidad(oportunidadRepo);

const crearCotizacion = new CrearCotizacion(cotizacionRepo, repo);
const actualizarCotizacion = new ActualizarCotizacion(cotizacionRepo);
const listarCotizaciones = new ListarCotizaciones(cotizacionRepo);
const obtenerCotizacion = new ObtenerCotizacion(cotizacionRepo);
const cambiarEstadoCotizacion = new CambiarEstadoCotizacion(cotizacionRepo);
const convertirCotizacionAFactura = new ConvertirCotizacionAFactura(cotizacionRepo, repo, facturaRepo);

const BREADCRUMB_BASE = [{ label: 'Dashboard', href: '/dashboard' }, { label: 'Clientes', href: '/clientes' }];
const EXTRA_CSS = ['/css/clientes.css'];

// ========================================================
// CLIENTES
// ========================================================

export const lista = async (req, res) => {
  try {
    const { estado, tipo, q } = req.query;
    const clientes = await listarClientes.ejecutar({ estado, tipo, busqueda: q });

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
      filtroBusqueda: q ?? '',
    });
  } catch (err) {
    res.status(500).render('error', { title: 'Error', mensaje: err.message, breadcrumb: BREADCRUMB_BASE });
  }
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
  try {
    const { nombre, rut, tipo, giro, email, telefono, direccion, comuna, region, contacto, notas, codigo } = req.body;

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
      region: region || null,
      contacto: contacto || null,
      notas: notas || null,
    };

    await crearCliente.ejecutar(dto);
    res.redirect('/clientes');
  } catch (err) {
    res.render('clientes/crear', {
      title: 'Nuevo Cliente',
      extraCss: EXTRA_CSS,
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Nuevo cliente', href: '/clientes/nuevo' }],
      errores: [err.message],
    });
  }
};

export const detalle = async (req, res) => {
  try {
    const resultado = await obtenerCliente.ejecutar(req.params.id);
    if (!resultado) {
      return res.status(404).render('404', { title: 'Cliente no encontrado', breadcrumb: BREADCRUMB_BASE });
    }
    const { cliente, facturas, proyectos } = resultado;

    const [oportunidades, cotizaciones] = await Promise.all([
      listarOportunidades.ejecutar({ clienteId: Number(req.params.id) }),
      listarCotizaciones.ejecutar({ clienteId: Number(req.params.id) }),
    ]);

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
      oportunidades,
      cotizaciones,
    });
  } catch (err) {
    res.status(500).render('error', { title: 'Error', mensaje: err.message, breadcrumb: BREADCRUMB_BASE });
  }
};

export const formularioEditar = async (req, res) => {
  try {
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
  } catch (err) {
    res.status(500).render('error', { title: 'Error', mensaje: err.message, breadcrumb: BREADCRUMB_BASE });
  }
};

export const actualizar = async (req, res) => {
  try {
    const { nombre, rut, tipo, giro, email, telefono, direccion, comuna, region, contacto, estado, notas } = req.body;
    await actualizarCliente.ejecutar(req.params.id, {
      nombre,
      rut: rut || null,
      tipo,
      giro: giro || null,
      email: email || null,
      telefono: telefono || null,
      direccion: direccion || null,
      comuna: comuna || null,
      region: region || null,
      contacto: contacto || null,
      estado,
      notas: notas || null,
    });
    res.redirect(`/clientes/${req.params.id}`);
  } catch (err) {
    res.status(422).render('clientes/editar', {
      title: 'Editar cliente',
      extraCss: EXTRA_CSS,
      breadcrumb: BREADCRUMB_BASE,
      cliente: { id: req.params.id, ...req.body },
      errores: [err.message],
    });
  }
};

export const eliminar = async (req, res) => {
  try {
    const { accion } = await eliminarCliente.ejecutar(req.params.id);
    res.redirect(`/clientes?msg=${accion}`);
  } catch (err) {
    res.status(500).redirect('/clientes');
  }
};

// ========================================================
// OPORTUNIDADES
// ========================================================

export const listaOportunidades = async (req, res) => {
  try {
    const { etapa, clienteId } = req.query;
    const oportunidades = await listarOportunidades.ejecutar({ etapa, clienteId: clienteId ? Number(clienteId) : undefined });
    const totalEstimado = oportunidades.reduce((acc, o) => acc + (o.valorEstimado || 0), 0);

    res.render('clientes/oportunidades', {
      title: 'Oportunidades',
      extraCss: EXTRA_CSS,
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Oportunidades', href: '/clientes/oportunidades' }],
      oportunidades,
      totalEstimado,
      filtroEtapa: etapa ?? '',
    });
  } catch (err) {
    res.status(500).render('error', { title: 'Error', mensaje: err.message, breadcrumb: BREADCRUMB_BASE });
  }
};

export const formularioCrearOportunidad = async (req, res) => {
  try {
    const clientes = await listarClientes.ejecutar({ estado: 'activo' });
    res.render('clientes/crear-oportunidad', {
      title: 'Nueva Oportunidad',
      extraCss: EXTRA_CSS,
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Oportunidades', href: '/clientes/oportunidades' }, { label: 'Nueva', href: '/clientes/oportunidades/nueva' }],
      clientes,
      errores: [],
    });
  } catch (err) {
    res.status(500).render('error', { title: 'Error', mensaje: err.message, breadcrumb: BREADCRUMB_BASE });
  }
};

export const crearOportunidadHandler = async (req, res) => {
  try {
    const { clienteId, titulo, descripcion, valorEstimado, etapa, probabilidad, fechaCierreEstimada, responsable, notas } = req.body;
    await crearOportunidad.ejecutar({ clienteId, titulo, descripcion, valorEstimado, etapa, probabilidad, fechaCierreEstimada, responsable, notas });
    res.redirect('/clientes/oportunidades');
  } catch (err) {
    const clientes = await listarClientes.ejecutar({ estado: 'activo' }).catch(() => []);
    res.status(422).render('clientes/crear-oportunidad', {
      title: 'Nueva Oportunidad',
      extraCss: EXTRA_CSS,
      breadcrumb: BREADCRUMB_BASE,
      clientes,
      errores: [err.message],
    });
  }
};

export const actualizarOportunidadHandler = async (req, res) => {
  try {
    const { titulo, descripcion, valorEstimado, probabilidad, fechaCierreEstimada, responsable, notas } = req.body;
    await actualizarOportunidad.ejecutar(req.params.id, { titulo, descripcion, valorEstimado, probabilidad, fechaCierreEstimada, responsable, notas });
    res.redirect('/clientes/oportunidades');
  } catch (err) {
    res.status(422).json({ error: err.message });
  }
};

export const cambiarEtapaHandler = async (req, res) => {
  try {
    const { etapa } = req.body;
    await cambiarEtapaOportunidad.ejecutar(req.params.id, etapa);
    res.redirect('/clientes/oportunidades');
  } catch (err) {
    res.status(422).json({ error: err.message });
  }
};

// ========================================================
// COTIZACIONES
// ========================================================

export const listaCotizaciones = async (req, res) => {
  try {
    const { estado, clienteId } = req.query;
    const cotizaciones = await listarCotizaciones.ejecutar({ estado, clienteId: clienteId ? Number(clienteId) : undefined });
    res.render('clientes/cotizaciones', {
      title: 'Cotizaciones',
      extraCss: EXTRA_CSS,
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Cotizaciones', href: '/clientes/cotizaciones' }],
      cotizaciones,
      filtroEstado: estado ?? '',
    });
  } catch (err) {
    res.status(500).render('error', { title: 'Error', mensaje: err.message, breadcrumb: BREADCRUMB_BASE });
  }
};

export const formularioCrearCotizacion = async (req, res) => {
  try {
    const clientes = await listarClientes.ejecutar({ estado: 'activo' });
    const oportunidades = await listarOportunidades.ejecutar({});
    res.render('clientes/crear-cotizacion', {
      title: 'Nueva Cotización',
      extraCss: EXTRA_CSS,
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Cotizaciones', href: '/clientes/cotizaciones' }, { label: 'Nueva', href: '/clientes/cotizaciones/crear' }],
      clientes,
      oportunidades,
      errores: [],
    });
  } catch (err) {
    res.status(500).render('error', { title: 'Error', mensaje: err.message, breadcrumb: BREADCRUMB_BASE });
  }
};

export const crearCotizacionHandler = async (req, res) => {
  try {
    const { clienteId, oportunidadId, fecha, fechaVencimiento, notas } = req.body;

    const descripciones = [].concat(req.body['lineas[descripcion]'] || []);
    const cantidades = [].concat(req.body['lineas[cantidad]'] || []);
    const precios = [].concat(req.body['lineas[precioUnitario]'] || []);
    const descuentos = [].concat(req.body['lineas[descuento]'] || []);

    const lineas = descripciones.map((desc, i) => ({
      descripcion: desc,
      cantidad: Number(cantidades[i] || 1),
      precioUnitario: Number(precios[i] || 0),
      descuento: Number(descuentos[i] || 0),
    }));

    await crearCotizacion.ejecutar({ clienteId, oportunidadId, fecha, fechaVencimiento, notas, lineas });
    res.redirect('/clientes/cotizaciones');
  } catch (err) {
    const clientes = await listarClientes.ejecutar({ estado: 'activo' }).catch(() => []);
    const oportunidades = await listarOportunidades.ejecutar({}).catch(() => []);
    res.status(422).render('clientes/crear-cotizacion', {
      title: 'Nueva Cotización',
      extraCss: EXTRA_CSS,
      breadcrumb: BREADCRUMB_BASE,
      clientes,
      oportunidades,
      errores: [err.message],
    });
  }
};

export const detalleCotizacion = async (req, res) => {
  try {
    const cotizacion = await obtenerCotizacion.ejecutar(req.params.id);
    if (!cotizacion) {
      return res.status(404).render('404', { title: 'Cotización no encontrada', breadcrumb: BREADCRUMB_BASE });
    }
    const cliente = await repo.buscarPorId(cotizacion.clienteId);
    res.render('clientes/detalle-cotizacion', {
      title: `Cotización ${cotizacion.numero}`,
      extraCss: EXTRA_CSS,
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: 'Cotizaciones', href: '/clientes/cotizaciones' },
        { label: cotizacion.numero, href: `/clientes/cotizaciones/${cotizacion.id}` },
      ],
      cotizacion,
      cliente,
    });
  } catch (err) {
    res.status(500).render('error', { title: 'Error', mensaje: err.message, breadcrumb: BREADCRUMB_BASE });
  }
};

export const cambiarEstadoCotizacionHandler = async (req, res) => {
  try {
    const { estado } = req.body;
    await cambiarEstadoCotizacion.ejecutar(req.params.id, estado);
    res.redirect(`/clientes/cotizaciones/${req.params.id}`);
  } catch (err) {
    res.status(422).json({ error: err.message });
  }
};

export const convertirCotizacion = async (req, res) => {
  try {
    await convertirCotizacionAFactura.ejecutar(req.params.id);
    res.redirect('/facturacion');
  } catch (err) {
    res.status(422).json({ error: err.message });
  }
};
