import { SequelizeProyectoRepository } from '../../../infrastructure/repositories/SequelizeProyectoRepository.js';
import { SequelizeTareaRepository } from '../../../infrastructure/repositories/SequelizeTareaRepository.js';
import { SequelizeClienteRepository } from '../../../infrastructure/repositories/SequelizeClienteRepository.js';
import { SequelizeFacturaRepository } from '../../../infrastructure/repositories/SequelizeFacturaRepository.js';
import { SequelizeCuentaRepository } from '../../../infrastructure/repositories/SequelizeCuentaRepository.js';
import { SequelizeGastoRepository } from '../../../infrastructure/repositories/SequelizeGastoRepository.js';
import { CrearProyecto } from '../../../application/proyectos/CrearProyecto.js';
import { ListarProyectos } from '../../../application/proyectos/ListarProyectos.js';
import { ObtenerProyecto } from '../../../application/proyectos/ObtenerProyecto.js';
import { ActualizarProyecto } from '../../../application/proyectos/ActualizarProyecto.js';
import { EliminarProyecto } from '../../../application/proyectos/EliminarProyecto.js';
import { CrearTarea } from '../../../application/proyectos/CrearTarea.js';
import { ActualizarTarea } from '../../../application/proyectos/ActualizarTarea.js';
import { EliminarTarea } from '../../../application/proyectos/EliminarTarea.js';
import { CambiarEstadoProyecto } from '../../../application/proyectos/CambiarEstadoProyecto.js';
import { VincularFacturaAProyecto } from '../../../application/proyectos/VincularFacturaAProyecto.js';
import { ListarClientes } from '../../../application/clientes/ListarClientes.js';
import { ListarFacturas } from '../../../application/facturacion/ListarFacturas.js';
import { ListarCuentas } from '../../../application/contabilidad/ListarCuentas.js';

const proyectoRepo = new SequelizeProyectoRepository();
const tareaRepo = new SequelizeTareaRepository();
const clienteRepo = new SequelizeClienteRepository();
const facturaRepo = new SequelizeFacturaRepository();
const cuentaRepo = new SequelizeCuentaRepository();
const gastoRepo = new SequelizeGastoRepository();
const listarClientes = new ListarClientes(clienteRepo);
const listarFacturas = new ListarFacturas(facturaRepo);
const listarCuentas = new ListarCuentas(cuentaRepo);

const listarProyectos = new ListarProyectos(proyectoRepo);
const crearProyecto = new CrearProyecto(proyectoRepo);
const obtenerProyecto = new ObtenerProyecto(proyectoRepo, tareaRepo, facturaRepo, gastoRepo);
const actualizarProyecto = new ActualizarProyecto(proyectoRepo);
const eliminarProyecto = new EliminarProyecto(proyectoRepo, tareaRepo);
const crearTarea = new CrearTarea(proyectoRepo, tareaRepo);
const actualizarTarea = new ActualizarTarea(tareaRepo);
const eliminarTarea = new EliminarTarea(tareaRepo);
const cambiarEstadoProyecto = new CambiarEstadoProyecto(proyectoRepo);
const vincularFacturaAProyecto = new VincularFacturaAProyecto(proyectoRepo, facturaRepo);

const BREADCRUMB_BASE = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Proyectos', href: '/proyectos' },
];
const EXTRA_CSS = ['/css/proyectos.css'];

export const lista = async (req, res) => {
  const { estado } = req.query;
  const proyectos = await listarProyectos.ejecutar({ estado });

  const totalPresupuesto = proyectos
    .filter(p => p.estado !== 'cancelado')
    .reduce((sum, p) => sum + (p.presupuesto || 0), 0);

  const resumen = {
    total: proyectos.length,
    planificado: proyectos.filter((p) => p.estado === 'planificado').length,
    activo: proyectos.filter((p) => p.estado === 'activo').length,
    en_pausa: proyectos.filter((p) => p.estado === 'en_pausa').length,
    completado: proyectos.filter((p) => p.estado === 'completado').length,
    cancelado: proyectos.filter((p) => p.estado === 'cancelado').length,
    totalPresupuesto
  };

  res.render('proyectos/lista', {
    title: 'Gestión de Proyectos',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Listado', href: '/proyectos' }],
    extraCss: EXTRA_CSS,
    proyectos,
    resumen,
    filtros: { 
      estado: estado ?? '' 
    },
    queryStr: new URLSearchParams(req.query).toString()
  });
};

export const formularioCrear = async (_req, res) => {
  const [clientes, cuentas] = await Promise.all([
    listarClientes.ejecutar({ estado: 'activo' }),
    listarCuentas.ejecutar({ soloDetalle: true }),
  ]);
  res.render('proyectos/crear', {
    title: 'Nuevo Proyecto',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Nuevo Proyecto', href: '/proyectos/nuevo' }],
    extraCss: EXTRA_CSS,
    clientes,
    cuentas,
    errores: [],
  });
};

export const crear = async (req, res) => {
  const { nombre, descripcion, clienteId, clienteNombre, presupuesto, fechaInicio, fechaFin, cuentaContableId } = req.body;

  const dto = {
    nombre,
    descripcion,
    clienteId: clienteId ? Number(clienteId) : null,
    clienteNombre,
    presupuesto: presupuesto ? Number(presupuesto) : 0,
    fechaInicio: fechaInicio || null,
    fechaFin: fechaFin || null,
    cuentaContableId: cuentaContableId ? Number(cuentaContableId) : null,
  };

  await crearProyecto.ejecutar(dto);
  res.redirect('/proyectos');
};

export const detalle = async (req, res) => {
  try {
    const { proyecto, tareas, facturas, financiero } = await obtenerProyecto.ejecutar(req.params.id);

    const totalHorasEstimadas = tareas.reduce((sum, t) => sum + (t.horasEstimadas || 0), 0);
    const totalHorasReales = tareas.reduce((sum, t) => sum + (t.horasReales || 0), 0);
    const pctAvanceHoras = totalHorasEstimadas > 0
      ? Math.min(100, Math.round((totalHorasReales / totalHorasEstimadas) * 100))
      : 0;

    // Mapear facturas vinculadas a objetos de vista (sin exponer métodos de dominio a la plantilla)
    const facturasVm = facturas.map((f) => ({
      id: f.id,
      numero: f.numero,
      clienteNombre: f.clienteNombre,
      estado: f.estado,
      totalFormateado: f.calcularTotal().toLocaleString('es-CL', { minimumFractionDigits: 0 }),
    }));

    // Facturas disponibles para vincular: no vinculadas aún Y del mismo cliente que el proyecto
    const todasFacturas = await listarFacturas.ejecutar({});
    const facturasDisponiblesVm = todasFacturas
      .filter(
        (f) =>
          !proyecto.facturaIds.includes(f.id) &&
          (proyecto.clienteId === null || f.clienteId === proyecto.clienteId),
      )
      .map((f) => ({
        id: f.id,
        numero: f.numero,
        clienteNombre: f.clienteNombre,
        totalFormateado: f.calcularTotal().toLocaleString('es-CL', { minimumFractionDigits: 0 }),
      }));

    res.render('proyectos/detalle', {
      title: proyecto.nombre,
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: 'Listado', href: '/proyectos' },
        { label: proyecto.nombre, href: `/proyectos/${proyecto.id}` },
      ],
      extraCss: EXTRA_CSS,
      proyecto,
      tareas,
      facturas: facturasVm,
      facturasDisponibles: facturasDisponiblesVm,
      financiero,
      totalHorasEstimadas,
      totalHorasReales,
      pctAvanceHoras,
    });
  } catch (err) {
    if (err.message.includes('no encontrado')) {
      return res.status(404).render('errors/404', { title: 'Proyecto no encontrado' });
    }
    throw err;
  }
};

export const formularioEditar = async (req, res) => {
  const [{ proyecto }, clientes, cuentas] = await Promise.all([
    obtenerProyecto.ejecutar(req.params.id),
    listarClientes.ejecutar({ estado: 'activo' }),
    listarCuentas.ejecutar({ soloDetalle: true }),
  ]);

  res.render('proyectos/editar', {
    title: `Editar — ${proyecto.nombre}`,
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Listado', href: '/proyectos' },
      { label: proyecto.nombre, href: `/proyectos/${proyecto.id}` },
      { label: 'Editar', href: `/proyectos/${proyecto.id}/editar` },
    ],
    extraCss: EXTRA_CSS,
    proyecto,
    clientes,
    cuentas,
    errores: [],
  });
};

export const actualizar = async (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, clienteId, clienteNombre, presupuesto, fechaInicio, fechaFin, cuentaContableId } = req.body;

  const dto = {
    nombre,
    descripcion,
    clienteId: clienteId ? Number(clienteId) : null,
    clienteNombre,
    presupuesto: presupuesto !== undefined ? Number(presupuesto) : undefined,
    fechaInicio: fechaInicio || null,
    fechaFin: fechaFin || null,
    cuentaContableId: cuentaContableId ? Number(cuentaContableId) : null,
  };

  await actualizarProyecto.ejecutar(id, dto);
  res.redirect(`/proyectos/${id}`);
};

export const eliminar = async (req, res) => {
  await eliminarProyecto.ejecutar(req.params.id);
  res.redirect('/proyectos');
};

export const cambiarEstado = async (req, res) => {
  const { id } = req.params;
  const { accion } = req.body;

  const accionesValidas = ['activar', 'pausar', 'completar', 'cancelar'];
  if (!accionesValidas.includes(accion)) {
    return res.status(400).json({ ok: false, error: 'Acción no válida.' });
  }

  try {
    const proyecto = await cambiarEstadoProyecto.ejecutar(id, accion);
    return res.json({ ok: true, estado: proyecto.estado });
  } catch (err) {
    const status = err.message.includes('no encontrado') ? 404 : 422;
    return res.status(status).json({ ok: false, error: err.message });
  }
};

export const vincularFactura = async (req, res) => {
  const { id } = req.params;
  const { facturaId } = req.body;

  if (!facturaId) return res.status(400).json({ ok: false, error: 'facturaId es requerido.' });

  try {
    await vincularFacturaAProyecto.ejecutar(id, facturaId);
    return res.redirect(`/proyectos/${id}`);
  } catch (err) {
    return res.redirect(`/proyectos/${id}?error=${encodeURIComponent(err.message)}`);
  }
};

export const crearTareaAction = async (req, res) => {
  const { id } = req.params;
  const { titulo, descripcion, responsable, fechaVencimiento, horasEstimadas } = req.body;

  try {
    await crearTarea.ejecutar(id, {
      titulo,
      descripcion,
      responsable,
      fechaVencimiento: fechaVencimiento || null,
      horasEstimadas: horasEstimadas ? Number(horasEstimadas) : 0,
    });
    res.redirect(`/proyectos/${id}`);
  } catch (err) {
    res.redirect(`/proyectos/${id}?error=${encodeURIComponent(err.message)}`);
  }
};

export const actualizarTareaAction = async (req, res) => {
  const { id, tareaId } = req.params;
  const { titulo, descripcion, estado, responsable, fechaVencimiento, horasEstimadas, horasReales } = req.body;

  try {
    await actualizarTarea.ejecutar(tareaId, {
      titulo,
      descripcion,
      estado,
      responsable,
      fechaVencimiento: fechaVencimiento || null,
      horasEstimadas: horasEstimadas !== undefined ? Number(horasEstimadas) : undefined,
      horasReales: horasReales !== undefined ? Number(horasReales) : undefined,
    });
    res.redirect(`/proyectos/${id}`);
  } catch (err) {
    res.redirect(`/proyectos/${id}?error=${encodeURIComponent(err.message)}`);
  }
};

export const eliminarTareaAction = async (req, res) => {
  const { id, tareaId } = req.params;
  try {
    await eliminarTarea.ejecutar(tareaId);
    res.redirect(`/proyectos/${id}`);
  } catch (err) {
    res.redirect(`/proyectos/${id}?error=${encodeURIComponent(err.message)}`);
  }
};
