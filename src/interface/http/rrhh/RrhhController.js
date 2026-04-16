import { CrearEmpleado } from '../../../application/rrhh/CrearEmpleado.js';
import { ListarEmpleados } from '../../../application/rrhh/ListarEmpleados.js';
import { ObtenerEmpleado } from '../../../application/rrhh/ObtenerEmpleado.js';
import { ActualizarEmpleado } from '../../../application/rrhh/ActualizarEmpleado.js';
import { SequelizeEmpleadoRepository } from '../../../infrastructure/repositories/SequelizeEmpleadoRepository.js';

const repo = new SequelizeEmpleadoRepository();
const listarEmpleados = new ListarEmpleados(repo);
const crearEmpleado = new CrearEmpleado(repo);
const obtenerEmpleado = new ObtenerEmpleado(repo);
const actualizarEmpleado = new ActualizarEmpleado(repo);

const BREADCRUMB_BASE = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'RRHH', href: '/rrhh' },
];
const EXTRA_CSS = ['/css/rrhh.css'];

const DEPARTAMENTOS = [
  'Administración', 'Finanzas', 'Contabilidad', 'Recursos Humanos',
  'Tecnología', 'Ventas', 'Operaciones', 'Legal', 'Marketing',
];

export const lista = async (req, res) => {
  const { estado, departamento } = req.query;
  const empleados = await listarEmpleados.ejecutar({ estado, departamento });

  const resumen = {
    total: empleados.length,
    activos: empleados.filter((e) => e.estado === 'activo').length,
    licencia: empleados.filter((e) => e.estado === 'licencia').length,
    inactivos: empleados.filter((e) => e.estado === 'inactivo').length,
  };

  const departamentosUsados = [...new Set(empleados.map((e) => e.departamento))].sort();

  res.render('rrhh/lista', {
    title: 'Empleados',
    extraCss: EXTRA_CSS,
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Listado', href: '/rrhh' }],
    empleados,
    resumen,
    filtroEstado: estado ?? '',
    filtroDepartamento: departamento ?? '',
    departamentosUsados,
  });
};

export const formularioCrear = (_req, res) => {
  res.render('rrhh/crear', {
    title: 'Nuevo Empleado',
    extraCss: EXTRA_CSS,
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Nuevo empleado', href: '/rrhh/nuevo' }],
    departamentos: DEPARTAMENTOS,
    errores: [],
  });
};

export const crear = async (req, res) => {
  const {
    rut, nombre, apellidoPaterno, apellidoMaterno, email, telefono,
    cargo, departamento, fechaIngreso, tipoContrato, sueldoBase,
  } = req.body;

  const dto = {
    rut: rut || null,
    nombre,
    apellidoPaterno,
    apellidoMaterno: apellidoMaterno || null,
    email,
    telefono: telefono || null,
    cargo,
    departamento,
    fechaIngreso: new Date(fechaIngreso),
    tipoContrato,
    sueldoBase: Number(sueldoBase) || 0,
  };

  await crearEmpleado.ejecutar(dto);
  res.redirect('/rrhh');
};

export const detalle = async (req, res) => {
  const empleado = await obtenerEmpleado.ejecutar(req.params.id);
  if (!empleado) {
    return res.status(404).render('404', { title: 'Empleado no encontrado', breadcrumb: BREADCRUMB_BASE });
  }
  res.render('rrhh/detalle', {
    title: `${empleado.nombre} ${empleado.apellidoPaterno}`,
    extraCss: EXTRA_CSS,
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Listado', href: '/rrhh' },
      { label: `${empleado.nombre} ${empleado.apellidoPaterno}`, href: `/rrhh/${empleado.id}` },
    ],
    empleado,
  });
};

export const formularioEditar = async (req, res) => {
  const empleado = await obtenerEmpleado.ejecutar(req.params.id);
  if (!empleado) {
    return res.status(404).render('404', { title: 'Empleado no encontrado', breadcrumb: BREADCRUMB_BASE });
  }
  res.render('rrhh/editar', {
    title: `Editar — ${empleado.nombre} ${empleado.apellidoPaterno}`,
    extraCss: EXTRA_CSS,
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Listado', href: '/rrhh' },
      { label: 'Editar', href: `/rrhh/${empleado.id}/editar` },
    ],
    empleado,
    departamentos: DEPARTAMENTOS,
    errores: [],
  });
};

export const actualizar = async (req, res) => {
  const {
    rut, nombre, apellidoPaterno, apellidoMaterno, email, telefono,
    cargo, departamento, fechaIngreso, fechaSalida, estado, tipoContrato, sueldoBase,
  } = req.body;

  const cambios = {
    rut: rut || null,
    nombre,
    apellidoPaterno,
    apellidoMaterno: apellidoMaterno || null,
    email,
    telefono: telefono || null,
    cargo,
    departamento,
    fechaIngreso: new Date(fechaIngreso),
    fechaSalida: fechaSalida ? new Date(fechaSalida) : null,
    estado,
    tipoContrato,
    sueldoBase: Number(sueldoBase) || 0,
  };

  await actualizarEmpleado.ejecutar(req.params.id, cambios);
  res.redirect(`/rrhh/${req.params.id}`);
};
