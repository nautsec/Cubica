import { SequelizeProyectoRepository } from '../../../infrastructure/repositories/SequelizeProyectoRepository.js';
import { SequelizeTareaRepository } from '../../../infrastructure/repositories/SequelizeTareaRepository.js';
import { SequelizeClienteRepository } from '../../../infrastructure/repositories/SequelizeClienteRepository.js';
import { CrearProyecto } from '../../../application/proyectos/CrearProyecto.js';
import { ListarProyectos } from '../../../application/proyectos/ListarProyectos.js';
import { ObtenerProyecto } from '../../../application/proyectos/ObtenerProyecto.js';
import { ActualizarProyecto } from '../../../application/proyectos/ActualizarProyecto.js';
import { EliminarProyecto } from '../../../application/proyectos/EliminarProyecto.js';
import { CrearTarea } from '../../../application/proyectos/CrearTarea.js';
import { ActualizarTarea } from '../../../application/proyectos/ActualizarTarea.js';
import { EliminarTarea } from '../../../application/proyectos/EliminarTarea.js';
import { ListarClientes } from '../../../application/clientes/ListarClientes.js';

const proyectoRepo = new SequelizeProyectoRepository();
const tareaRepo = new SequelizeTareaRepository();
const clienteRepo = new SequelizeClienteRepository();
const listarClientes = new ListarClientes(clienteRepo);

const listarProyectos = new ListarProyectos(proyectoRepo);
const crearProyecto = new CrearProyecto(proyectoRepo);
const obtenerProyecto = new ObtenerProyecto(proyectoRepo, tareaRepo);
const actualizarProyecto = new ActualizarProyecto(proyectoRepo);
const eliminarProyecto = new EliminarProyecto(proyectoRepo, tareaRepo);
const crearTarea = new CrearTarea(proyectoRepo, tareaRepo);
const actualizarTarea = new ActualizarTarea(tareaRepo);
const eliminarTarea = new EliminarTarea(tareaRepo);

const BREADCRUMB_BASE = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Proyectos', href: '/proyectos' },
];
const EXTRA_CSS = ['/css/proyectos.css'];

export const lista = async (req, res) => {
  const { estado } = req.query;
  const proyectos = await listarProyectos.ejecutar({ estado });

  const resumen = {
    total: proyectos.length,
    planificado: proyectos.filter((p) => p.estado === 'planificado').length,
    activo: proyectos.filter((p) => p.estado === 'activo').length,
    en_pausa: proyectos.filter((p) => p.estado === 'en_pausa').length,
    completado: proyectos.filter((p) => p.estado === 'completado').length,
    cancelado: proyectos.filter((p) => p.estado === 'cancelado').length,
  };

  res.render('proyectos/lista', {
    title: 'Proyectos',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Listado', href: '/proyectos' }],
    extraCss: EXTRA_CSS,
    proyectos,
    resumen,
    filtroEstado: estado ?? '',
  });
};

export const formularioCrear = async (_req, res) => {
  const clientes = await listarClientes.ejecutar({ estado: 'activo' });
  res.render('proyectos/crear', {
    title: 'Nuevo Proyecto',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Nuevo Proyecto', href: '/proyectos/nuevo' }],
    extraCss: EXTRA_CSS,
    clientes,
    errores: [],
  });
};

export const crear = async (req, res) => {
  const { codigo, nombre, descripcion, clienteId, clienteNombre, presupuesto, fechaInicio, fechaFin, cuentaContableId } = req.body;

  const dto = {
    codigo,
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
  const { proyecto, tareas } = await obtenerProyecto.ejecutar(req.params.id);

  const totalHorasEstimadas = tareas.reduce((sum, t) => sum + (t.horasEstimadas || 0), 0);
  const totalHorasReales = tareas.reduce((sum, t) => sum + (t.horasReales || 0), 0);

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
    totalHorasEstimadas,
    totalHorasReales,
  });
};

export const formularioEditar = async (req, res) => {
  const [{ proyecto }, clientes] = await Promise.all([
    obtenerProyecto.ejecutar(req.params.id),
    listarClientes.ejecutar({ estado: 'activo' }),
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

  const proyecto = await proyectoRepo.buscarPorId(id);
  if (!proyecto) return res.status(404).json({ ok: false, error: 'Proyecto no encontrado.' });

  const acciones = {
    activar: () => proyecto.activar(),
    pausar: () => proyecto.pausar(),
    completar: () => proyecto.completar(),
    cancelar: () => proyecto.cancelar(),
  };

  if (!acciones[accion]) {
    return res.status(400).json({ ok: false, error: 'Acción no válida.' });
  }

  try {
    acciones[accion]();
    await proyectoRepo.guardar(proyecto);
    return res.json({ ok: true, estado: proyecto.estado });
  } catch (err) {
    return res.status(422).json({ ok: false, error: err.message });
  }
};

export const crearTareaAction = async (req, res) => {
  const { id } = req.params;
  const { titulo, descripcion, responsable, fechaVencimiento, horasEstimadas } = req.body;

  await crearTarea.ejecutar(id, {
    titulo,
    descripcion,
    responsable,
    fechaVencimiento: fechaVencimiento || null,
    horasEstimadas: horasEstimadas ? Number(horasEstimadas) : 0,
  });

  res.redirect(`/proyectos/${id}`);
};

export const actualizarTareaAction = async (req, res) => {
  const { id, tareaId } = req.params;
  const { titulo, descripcion, estado, responsable, fechaVencimiento, horasEstimadas, horasReales } = req.body;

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
};

export const eliminarTareaAction = async (req, res) => {
  const { id, tareaId } = req.params;
  await eliminarTarea.ejecutar(tareaId);
  res.redirect(`/proyectos/${id}`);
};
