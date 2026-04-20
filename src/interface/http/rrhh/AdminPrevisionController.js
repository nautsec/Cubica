import { ListarAfps } from '../../../application/rrhh/ListarAfps.js';
import { CrearAfp } from '../../../application/rrhh/CrearAfp.js';
import { ActualizarAfp } from '../../../application/rrhh/ActualizarAfp.js';
import { ObtenerAfp } from '../../../application/rrhh/ObtenerAfp.js';
import { ListarIsapres } from '../../../application/rrhh/ListarIsapres.js';
import { CrearIsapre } from '../../../application/rrhh/CrearIsapre.js';
import { ActualizarIsapre } from '../../../application/rrhh/ActualizarIsapre.js';
import { ObtenerIsapre } from '../../../application/rrhh/ObtenerIsapre.js';
import { SequelizeAfpRepository } from '../../../infrastructure/repositories/SequelizeAfpRepository.js';
import { SequelizeIsapreRepository } from '../../../infrastructure/repositories/SequelizeIsapreRepository.js';
import { SequelizeEmpleadoRepository } from '../../../infrastructure/repositories/SequelizeEmpleadoRepository.js';

const afpRepo = new SequelizeAfpRepository();
const isapreRepo = new SequelizeIsapreRepository();
const empleadoRepo = new SequelizeEmpleadoRepository();

const listarAfps = new ListarAfps(afpRepo);
const crearAfp = new CrearAfp(afpRepo);
const actualizarAfp = new ActualizarAfp(afpRepo);
const obtenerAfp = new ObtenerAfp(afpRepo);

const listarIsapres = new ListarIsapres(isapreRepo);
const crearIsapre = new CrearIsapre(isapreRepo);
const actualizarIsapre = new ActualizarIsapre(isapreRepo);
const obtenerIsapre = new ObtenerIsapre(isapreRepo);

const BREADCRUMB_BASE = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'RRHH', href: '/rrhh' },
];
const EXTRA_CSS = ['/css/rrhh.css', '/css/admin-prevision.css'];

// ═══════════════════════════════════════════════════════════════════════════
// AFP - ADMINISTRACIÓN DE FONDOS DE PENSIONES
// ═══════════════════════════════════════════════════════════════════════════

/**
 * GET /rrhh/admin/afp
 * Lista todas las AFP con estadísticas
 */
export const listaAfps = async (req, res) => {
  const { estado } = req.query;
  const afps = await listarAfps.ejecutar({ estado });
  
  const resumen = {
    total: afps.length,
    activas: afps.filter((a) => a.estado === 'activa').length,
    inactivas: afps.filter((a) => a.estado === 'inactiva').length,
  };

  res.render('rrhh/admin-afp-lista', {
    title: 'Administrar AFP',
    extraCss: EXTRA_CSS,
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Configuración', href: '/rrhh/admin/afp' },
      { label: 'AFP', href: '/rrhh/admin/afp' },
    ],
    afps,
    resumen,
    filtroEstado: estado ?? '',
  });
};

/**
 * GET /rrhh/admin/afp/nueva
 * Formulario para crear nueva AFP
 */
export const formularioCrearAfp = (_req, res) => {
  res.render('rrhh/admin/afp/crear', {
    title: 'Nueva AFP',
    extraCss: EXTRA_CSS,
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Configuración', href: '/rrhh/admin/afp' },
      { label: 'AFP', href: '/rrhh/admin/afp' },
      { label: 'Nueva', href: '/rrhh/admin/afp/nueva' },
    ],
    errores: [],
  });
};

/**
 * POST /rrhh/admin/afp
 * Crear nueva AFP
 */
export const crearAfpPost = async (req, res) => {
  const { codigo, nombre, comision, estado, vigenciaDesde, vigenciaHasta } = req.body;

  try {
    const dto = {
      codigo: codigo.toUpperCase().trim(),
      nombre: nombre.trim(),
      comision: parseFloat(comision),
      estado: estado || 'activa',
      vigenciaDesde: vigenciaDesde ? new Date(vigenciaDesde) : null,
      vigenciaHasta: vigenciaHasta ? new Date(vigenciaHasta) : null,
    };

    await crearAfp.ejecutar(dto);
    res.redirect('/rrhh/admin/afp');
  } catch (error) {
    console.error('Error al crear AFP:', error);
    res.render('rrhh/admin-afp-crear', {
      title: 'Nueva AFP',
      extraCss: EXTRA_CSS,
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: 'Configuración', href: '/rrhh/admin/afp' },
        { label: 'AFP', href: '/rrhh/admin/afp' },
        { label: 'Nueva', href: '/rrhh/admin/afp/nueva' },
      ],
      errores: [error.message],
    });
  }
};

/**
 * GET /rrhh/admin/afp/:id/editar
 * Formulario para editar AFP existente
 */
export const formularioEditarAfp = async (req, res) => {
  const { id } = req.params;
  const afp = await obtenerAfp.ejecutar(id);

  if (!afp) {
    return res.status(404).render('404', { title: 'AFP no encontrada' });
  }

  // Contar empleados afiliados a esta AFP
  const empleados = await empleadoRepo.listar({ afpId: id });
  const empleadosActivos = empleados.filter((e) => e.estado === 'activo');

  res.render('rrhh/admin/afp/editar', {
    title: `Editar AFP - ${afp.nombre}`,
    extraCss: EXTRA_CSS,
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Configuración', href: '/rrhh/admin/afp' },
      { label: 'AFP', href: '/rrhh/admin/afp' },
      { label: afp.nombre, href: `/rrhh/admin/afp/${id}/editar` },
    ],
    afp,
    totalEmpleados: empleados.length,
    empleadosActivos: empleadosActivos.length,
    errores: [],
  });
};

/**
 * PUT /rrhh/admin/afp/:id
 * Actualizar AFP existente
 */
export const actualizarAfpPost = async (req, res) => {
  const { id } = req.params;
  const { codigo, nombre, comision, estado, vigenciaDesde, vigenciaHasta } = req.body;

  try {
    const dto = {
      codigo: codigo.toUpperCase().trim(),
      nombre: nombre.trim(),
      comision: parseFloat(comision),
      estado: estado || 'activa',
      vigenciaDesde: vigenciaDesde ? new Date(vigenciaDesde) : null,
      vigenciaHasta: vigenciaHasta ? new Date(vigenciaHasta) : null,
    };

    await actualizarAfp.ejecutar(id, dto);
    res.redirect('/rrhh/admin/afp');
  } catch (error) {
    console.error('Error al actualizar AFP:', error);
    const afp = await obtenerAfp.ejecutar(id);
    const empleados = await empleadoRepo.listar({ afpId: id });
    const empleadosActivos = empleados.filter((e) => e.estado === 'activo');

    res.render('rrhh/admin-afp-editar', {
      title: `Editar AFP - ${afp.nombre}`,
      extraCss: EXTRA_CSS,
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: 'Configuración', href: '/rrhh/admin/afp' },
        { label: 'AFP', href: '/rrhh/admin/afp' },
        { label: afp.nombre, href: `/rrhh/admin/afp/${id}/editar` },
      ],
      afp,
      totalEmpleados: empleados.length,
      empleadosActivos: empleadosActivos.length,
      errores: [error.message],
    });
  }
};

// ═══════════════════════════════════════════════════════════════════════════
// ISAPRES - ADMINISTRACIÓN DE INSTITUCIONES DE SALUD PREVISIONAL
// ═══════════════════════════════════════════════════════════════════════════

/**
 * GET /rrhh/admin/isapres
 * Lista todas las Isapres con estadísticas
 */
export const listaIsapres = async (req, res) => {
  const { estado } = req.query;
  const isapres = await listarIsapres.ejecutar({ estado });
  
  // Obtener conteo de empleados por Isapre
  const empleados = await empleadoRepo.listar({});
  const empleadosConIsapre = empleados.filter((e) => e.tipoPrevision === 'isapre');
  
  const resumen = {
    total: isapres.length,
    activas: isapres.filter((i) => i.estado === 'activa').length,
    inactivas: isapres.filter((i) => i.estado === 'inactiva').length,
    empleadosIsapre: empleadosConIsapre.length,
    empleadosFonasa: empleados.filter((e) => e.tipoPrevision === 'fonasa').length,
  };

  res.render('rrhh/admin-isapres-lista', {
    title: 'Administrar Isapres',
    extraCss: EXTRA_CSS,
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Configuración', href: '/rrhh/admin/isapres' },
      { label: 'Isapres', href: '/rrhh/admin/isapres' },
    ],
    isapres,
    resumen,
    filtroEstado: estado ?? '',
  });
};

/**
 * GET /rrhh/admin/isapres/nueva
 * Formulario para crear nueva Isapre
 */
export const formularioCrearIsapre = (_req, res) => {
  res.render('rrhh/admin/isapres/crear', {
    title: 'Nueva Isapre',
    extraCss: EXTRA_CSS,
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Configuración', href: '/rrhh/admin/isapres' },
      { label: 'Isapres', href: '/rrhh/admin/isapres' },
      { label: 'Nueva', href: '/rrhh/admin/isapres/nueva' },
    ],
    errores: [],
  });
};

/**
 * POST /rrhh/admin/isapres
 * Crear nueva Isapre
 */
export const crearIsaprePost = async (req, res) => {
  const { codigo, nombre, estado } = req.body;

  try {
    const dto = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      estado: estado || 'activa',
    };

    await crearIsapre.ejecutar(dto);
    res.redirect('/rrhh/admin/isapres');
  } catch (error) {
    console.error('Error al crear Isapre:', error);
    res.render('rrhh/admin-isapres-crear', {
      title: 'Nueva Isapre',
      extraCss: EXTRA_CSS,
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: 'Configuración', href: '/rrhh/admin/isapres' },
        { label: 'Isapres', href: '/rrhh/admin/isapres' },
        { label: 'Nueva', href: '/rrhh/admin/isapres/nueva' },
      ],
      errores: [error.message],
    });
  }
};

/**
 * GET /rrhh/admin/isapres/:id/editar
 * Formulario para editar Isapre existente
 */
export const formularioEditarIsapre = async (req, res) => {
  const { id } = req.params;
  const isapre = await obtenerIsapre.ejecutar(id);

  if (!isapre) {
    return res.status(404).render('404', { title: 'Isapre no encontrada' });
  }

  // Contar empleados afiliados a esta Isapre
  const empleados = await empleadoRepo.listar({ isapreId: id });
  const empleadosActivos = empleados.filter((e) => e.estado === 'activo');

  res.render('rrhh/admin/isapres/editar', {
    title: `Editar Isapre - ${isapre.nombre}`,
    extraCss: EXTRA_CSS,
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Configuración', href: '/rrhh/admin/isapres' },
      { label: 'Isapres', href: '/rrhh/admin/isapres' },
      { label: isapre.nombre, href: `/rrhh/admin/isapres/${id}/editar` },
    ],
    isapre,
    totalEmpleados: empleados.length,
    empleadosActivos: empleadosActivos.length,
    errores: [],
  });
};

/**
 * PUT /rrhh/admin/isapres/:id
 * Actualizar Isapre existente
 */
export const actualizarIsaprePost = async (req, res) => {
  const { id } = req.params;
  const { codigo, nombre, estado } = req.body;

  try {
    const dto = {
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      estado: estado || 'activa',
    };

    await actualizarIsapre.ejecutar(id, dto);
    res.redirect('/rrhh/admin/isapres');
  } catch (error) {
    console.error('Error al actualizar Isapre:', error);
    const isapre = await obtenerIsapre.ejecutar(id);
    const empleados = await empleadoRepo.listar({ isapreId: id });
    const empleadosActivos = empleados.filter((e) => e.estado === 'activo');

    res.render('rrhh/admin-isapres-editar', {
      title: `Editar Isapre - ${isapre.nombre}`,
      extraCss: EXTRA_CSS,
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: 'Configuración', href: '/rrhh/admin/isapres' },
        { label: 'Isapres', href: '/rrhh/admin/isapres' },
        { label: isapre.nombre, href: `/rrhh/admin/isapres/${id}/editar` },
      ],
      isapre,
      totalEmpleados: empleados.length,
      empleadosActivos: empleadosActivos.length,
      errores: [error.message],
    });
  }
};
