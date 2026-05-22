import ejs from 'ejs';
import { CrearEmpleado } from '../../../application/rrhh/CrearEmpleado.js';
import { ListarEmpleados } from '../../../application/rrhh/ListarEmpleados.js';
import { ObtenerEmpleado } from '../../../application/rrhh/ObtenerEmpleado.js';
import { ActualizarEmpleado } from '../../../application/rrhh/ActualizarEmpleado.js';
import { SequelizeEmpleadoRepository } from '../../../infrastructure/repositories/SequelizeEmpleadoRepository.js';
import { RegistrarAsistencia } from '../../../application/rrhh/RegistrarAsistencia.js';
import { ListarAsistencia } from '../../../application/rrhh/ListarAsistencia.js';
import { GenerarLiquidacion } from '../../../application/rrhh/GenerarLiquidacion.js';
import { ListarLiquidaciones } from '../../../application/rrhh/ListarLiquidaciones.js';
import { ObtenerLiquidacion } from '../../../application/rrhh/ObtenerLiquidacion.js';
import { CambiarEstadoLiquidacion } from '../../../application/rrhh/CambiarEstadoLiquidacion.js';
import { SequelizeAsistenciaRepository } from '../../../infrastructure/repositories/SequelizeAsistenciaRepository.js';
import { SequelizeLiquidacionRepository } from '../../../infrastructure/repositories/SequelizeLiquidacionRepository.js';
import { SequelizeAfpRepository } from '../../../infrastructure/repositories/SequelizeAfpRepository.js';
import { SequelizeIsapreRepository } from '../../../infrastructure/repositories/SequelizeIsapreRepository.js';
import { SequelizePlantillaRepository } from '../../../infrastructure/repositories/SequelizePlantillaRepository.js';
import { SequelizeEmpresaRepository } from '../../../infrastructure/repositories/SequelizeEmpresaRepository.js';
import { ObtenerEmpresa } from '../../../application/admin/ObtenerEmpresa.js';
import { GuardarDocumento } from '../../../application/documentos/GuardarDocumento.js';
import { SequelizeDocumentoRepository } from '../../../infrastructure/repositories/SequelizeDocumentoRepository.js';
import { ListarAfps } from '../../../application/rrhh/ListarAfps.js';
import { ListarIsapres } from '../../../application/rrhh/ListarIsapres.js';
import { PdfGenerator } from '../../../infrastructure/services/PdfGenerator.js';
import { ExportService } from '../../../infrastructure/services/ExportService.js';

const repo = new SequelizeEmpleadoRepository();
const asistenciaRepo = new SequelizeAsistenciaRepository();
const liquidacionRepo = new SequelizeLiquidacionRepository();
const afpRepo = new SequelizeAfpRepository();
const isapreRepo = new SequelizeIsapreRepository();

const listarEmpleados = new ListarEmpleados(repo);
const crearEmpleado = new CrearEmpleado(repo);
const obtenerEmpleado = new ObtenerEmpleado(repo);
const actualizarEmpleado = new ActualizarEmpleado(repo);
const registrarAsistencia = new RegistrarAsistencia(asistenciaRepo, repo);
const listarAsistencia = new ListarAsistencia(asistenciaRepo);
const generarLiquidacion = new GenerarLiquidacion(liquidacionRepo, repo, asistenciaRepo);
const listarLiquidaciones = new ListarLiquidaciones(liquidacionRepo);
const obtenerLiquidacion = new ObtenerLiquidacion(liquidacionRepo);
const cambiarEstadoLiquidacion = new CambiarEstadoLiquidacion(liquidacionRepo);
const listarAfps = new ListarAfps(afpRepo);
const listarIsapres = new ListarIsapres(isapreRepo);
const plantillaRepo = new SequelizePlantillaRepository();
const obtenerEmpresa = new ObtenerEmpresa(new SequelizeEmpresaRepository());
const guardarDocumento = new GuardarDocumento(new SequelizeDocumentoRepository());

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
    totalSueldoBase: empleados.filter(e => e.estado === 'activo').reduce((sum, e) => sum + e.sueldoBase, 0)
  };

  const departamentosUsados = [...new Set(empleados.map((e) => e.departamento))].sort();

  res.render('rrhh/lista', {
    title: 'Empleados',
    extraCss: EXTRA_CSS,
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Listado', href: '/rrhh' }],
    empleados,
    resumen,
    filtros: {
      estado: estado ?? '',
      departamento: departamento ?? '',
    },
    departamentosUsados,
    queryStr: new URLSearchParams(req.query).toString()
  });
};

export const formularioCrear = async (_req, res) => {
  const afps = await listarAfps.ejecutar({ estado: 'activa' });
  const isapres = await listarIsapres.ejecutar({ estado: 'activa' });

  res.render('rrhh/crear', {
    title: 'Nuevo Empleado',
    extraCss: EXTRA_CSS,
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Nuevo empleado', href: '/rrhh/nuevo' }],
    departamentos: DEPARTAMENTOS,
    afps,
    isapres,
    errores: [],
  });
};

export const crear = async (req, res) => {
  const {
    rut, nombre, apellidoPaterno, apellidoMaterno, email, telefono,
    cargo, departamento, fechaIngreso, tipoContrato, sueldoBase,
    afpId, tipoPrevision, isapreId, planIsapre, cotizacionPactadaIsapre,
  } = req.body;

  const errores = [];
  if (tipoPrevision === 'isapre') {
    if (!isapreId) errores.push('Debe seleccionar una Isapre');
    if (!planIsapre?.trim()) errores.push('Debe especificar el plan');
    if (!cotizacionPactadaIsapre || Number(cotizacionPactadaIsapre) < 7) {
      errores.push('La cotización pactada debe ser >= 7%');
    }
  }

  if (errores.length > 0) {
    const afps = await listarAfps.ejecutar({ estado: 'activa' });
    const isapres = await listarIsapres.ejecutar({ estado: 'activa' });
    return res.status(400).render('rrhh/crear', {
      title: 'Nuevo Empleado',
      extraCss: EXTRA_CSS,
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Nuevo empleado', href: '/rrhh/nuevo' }],
      departamentos: DEPARTAMENTOS, afps, isapres, errores,
    });
  }

  const dto = {
    rut: rut || null, nombre, apellidoPaterno, apellidoMaterno: apellidoMaterno || null,
    email, telefono: telefono || null, cargo, departamento, fechaIngreso: new Date(fechaIngreso),
    tipoContrato, sueldoBase: Number(sueldoBase) || 0,
    afpId: afpId ? Number(afpId) : null, tipoPrevision: tipoPrevision || 'fonasa',
    isapreId: tipoPrevision === 'isapre' && isapreId ? Number(isapreId) : null,
    planIsapre: tipoPrevision === 'isapre' ? planIsapre : null,
    cotizacionPactadaIsapre: tipoPrevision === 'isapre' && cotizacionPactadaIsapre ? Number(cotizacionPactadaIsapre) / 100 : null,
  };

  await crearEmpleado.ejecutar(dto);
  res.redirect('/rrhh');
};

export const detalle = async (req, res) => {
  const empleado = await obtenerEmpleado.ejecutar(req.params.id);
  if (!empleado) return res.status(404).render('404', { title: 'No encontrado', breadcrumb: BREADCRUMB_BASE });
  res.render('rrhh/detalle', {
    title: `${empleado.nombre} ${empleado.apellidoPaterno}`,
    extraCss: EXTRA_CSS,
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Listado', href: '/rrhh' }, { label: empleado.nombre, href: `/rrhh/${empleado.id}` }],
    empleado,
  });
};

export const formularioEditar = async (req, res) => {
  const empleado = await obtenerEmpleado.ejecutar(req.params.id);
  if (!empleado) return res.status(404).render('404', { title: 'No encontrado', breadcrumb: BREADCRUMB_BASE });
  const afps = await listarAfps.ejecutar({ estado: 'activa' });
  const isapres = await listarIsapres.ejecutar({ estado: 'activa' });
  res.render('rrhh/editar', {
    title: `Editar — ${empleado.nombre}`,
    extraCss: EXTRA_CSS,
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Editar', href: `/rrhh/${empleado.id}/editar` }],
    empleado, departamentos: DEPARTAMENTOS, afps, isapres, errores: [],
  });
};

export const actualizar = async (req, res) => {
  const {
    rut, nombre, apellidoPaterno, apellidoMaterno, email, telefono,
    cargo, departamento, fechaIngreso, fechaSalida, estado, tipoContrato, sueldoBase,
    afpId, tipoPrevision, isapreId, planIsapre, cotizacionPactadaIsapre,
  } = req.body;

  const errores = [];
  if (tipoPrevision === 'isapre') {
    if (!isapreId) errores.push('Debe seleccionar una Isapre');
    if (!planIsapre?.trim()) errores.push('Debe especificar el plan');
    if (!cotizacionPactadaIsapre || Number(cotizacionPactadaIsapre) < 7) {
      errores.push('La cotización pactada debe ser >= 7%');
    }
  }

  if (errores.length > 0) {
    const empleado = await obtenerEmpleado.ejecutar(req.params.id);
    const afps = await listarAfps.ejecutar({ estado: 'activa' });
    const isapres = await listarIsapres.ejecutar({ estado: 'activa' });
    return res.status(400).render('rrhh/editar', {
      title: `Editar — ${empleado.nombre}`,
      extraCss: EXTRA_CSS,
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Editar', href: `/rrhh/${req.params.id}/editar` }],
      empleado, departamentos: DEPARTAMENTOS, afps, isapres, errores,
    });
  }

  const cambios = {
    rut: rut || null, nombre, apellidoPaterno, apellidoMaterno: apellidoMaterno || null,
    email, telefono: telefono || null, cargo, departamento, fechaIngreso: new Date(fechaIngreso),
    fechaSalida: fechaSalida ? new Date(fechaSalida) : null, estado, tipoContrato, sueldoBase: Number(sueldoBase) || 0,
    afpId: afpId ? Number(afpId) : null, tipoPrevision: tipoPrevision || 'fonasa',
    isapreId: tipoPrevision === 'isapre' && isapreId ? Number(isapreId) : null,
    planIsapre: tipoPrevision === 'isapre' ? planIsapre : null,
    cotizacionPactadaIsapre: tipoPrevision === 'isapre' && cotizacionPactadaIsapre ? Number(cotizacionPactadaIsapre) / 100 : null,
  };

  await actualizarEmpleado.ejecutar(req.params.id, cambios);
  res.redirect(`/rrhh/${req.params.id}`);
};

// ── Asistencia ───────────────────────────────────────────────────────────────

export const listaAsistenciaGlobal = async (req, res) => {
  const { periodo, tipo } = req.query;
  const registros = await listarAsistencia.ejecutar({ periodo: periodo || null, tipo: tipo || null });
  const allRegistros = await listarAsistencia.ejecutar({ periodo: periodo || null });
  const resumen = {
    total: allRegistros.length,
    presente: allRegistros.filter(r => r.tipo === 'presente').length,
    ausente: allRegistros.filter(r => r.tipo === 'ausente').length,
    licencia: allRegistros.filter(r => r.tipo === 'licencia_medica').length,
  };
  res.render('rrhh/asistencia/global', {
    title: 'Asistencia', extraCss: EXTRA_CSS, breadcrumb: [...BREADCRUMB_BASE, { label: 'Asistencia', href: '/rrhh/asistencia' }],
    registros, resumen, filtroPeriodo: periodo ?? '', filtroTipo: tipo ?? '',
  });
};

export const listaAsistencia = async (req, res) => {
  const empleado = await obtenerEmpleado.ejecutar(req.params.id);
  if (!empleado) return res.status(404).render('404', { title: 'No encontrado' });
  const { periodo } = req.query;
  const registros = await listarAsistencia.ejecutar({ empleadoId: req.params.id, periodo: periodo || null });
  const resumen = {
    total: registros.length,
    presente: registros.filter(r => ['presente', 'trabajo_fin_de_semana'].includes(r.tipo)).length,
    ausente: registros.filter(r => r.tipo === 'ausente').length,
    licencia: registros.filter(r => r.tipo === 'licencia_medica').length,
  };
  res.render('rrhh/asistencia/lista', {
    title: `Asistencia — ${empleado.nombre}`, extraCss: EXTRA_CSS,
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Asistencia', href: `/rrhh/${empleado.id}/asistencia` }],
    empleado, registros, resumen, filtroPeriodo: periodo ?? '',
  });
};

export const formularioRegistrarAsistencia = async (req, res) => {
  const empleado = await obtenerEmpleado.ejecutar(req.params.id);
  if (!empleado) return res.status(404).render('404');
  res.render('rrhh/asistencia/registrar', {
    title: `Registrar Asistencia — ${empleado.nombre}`, extraCss: EXTRA_CSS,
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Registrar', href: `/rrhh/${empleado.id}/asistencia/registrar` }],
    empleado, errores: [],
  });
};

export const registrarAsistenciaPost = async (req, res) => {
  await registrarAsistencia.ejecutar({ empleadoId: req.params.id, ...req.body });
  res.redirect(`/rrhh/${req.params.id}/asistencia`);
};

// ── Liquidaciones ────────────────────────────────────────────────────────────

export const listaLiquidacionesGlobal = async (req, res) => {
  try {
    const { mes, anio, estado } = req.query;

    const mesActual = mes ? parseInt(mes) : new Date().getMonth() + 1;
    const anioActual = anio ? parseInt(anio) : new Date().getFullYear();

    const liquidaciones = await listarLiquidaciones.ejecutar({ 
      mes: mesActual,
      anio: anioActual,
      estado: estado || null 
    });

    const metrics = liquidaciones.reduce((acc, l) => {
      acc.totalLiquid += l.montoLiquido;
      acc.totalHaberes += l.totalHaberes;
      acc.totalDescuentos += l.totalDescuentos;
      return acc;
    }, { totalLiquid: 0, totalHaberes: 0, totalDescuentos: 0 });

    const resumen = {
      total: liquidaciones.length,
      borrador: liquidaciones.filter(l => l.estado === 'borrador').length,
      emitida: liquidaciones.filter(l => l.estado === 'emitida').length,
      pagada: liquidaciones.filter(l => l.estado === 'pagada').length,
      totalLiquid: metrics.totalLiquid,
      totalHaberes: metrics.totalHaberes,
      totalDescuentos: metrics.totalDescuentos
    };

    res.render('rrhh/liquidaciones/lista', {
      title: 'Liquidaciones de Sueldo', 
      extraCss: EXTRA_CSS,
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Liquidaciones', href: '/rrhh/liquidaciones' }],
      liquidaciones, 
      resumen, 
      filtros: { 
        mes: mesActual,
        anio: anioActual,
        estado: estado ?? '' 
      },
      queryStr: new URLSearchParams(req.query).toString()
    });
  } catch (err) {
    console.error('[rrhh/liquidaciones/lista]', err.message);
    res.status(500).render('errors/500', { title: 'Error', mensaje: err.message });
  }
};

export const listaLiquidacionesEmpleado = async (req, res) => {
  const empleado = await obtenerEmpleado.ejecutar(req.params.id);
  if (!empleado) return res.status(404).render('404');
  const liquidaciones = await listarLiquidaciones.ejecutar({ empleadoId: req.params.id });
  res.render('rrhh/liquidaciones/lista', {
    title: `Liquidaciones — ${empleado.nombre}`, extraCss: EXTRA_CSS,
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Liquidaciones', href: `/rrhh/${empleado.id}/liquidaciones` }],
    empleado, liquidaciones, filtroPeriodo: '', filtroEstado: '',
  });
};

export const formularioGenerarLiquidacion = async (req, res) => {
  const empleado = await obtenerEmpleado.ejecutar(req.params.id);
  if (!empleado) return res.status(404).render('404');
  const ahora = new Date();
  const periodoDefault = `${ahora.getFullYear()}${String(ahora.getMonth() + 1).padStart(2, '0')}`;
  res.render('rrhh/liquidaciones/crear', {
    title: `Generar Liquidación — ${empleado.nombre}`, extraCss: EXTRA_CSS,
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Generar', href: `/rrhh/${empleado.id}/liquidaciones/generar` }],
    empleado, periodoDefault, errores: [],
  });
};

export const generarLiquidacionPost = async (req, res) => {
  const liq = await generarLiquidacion.ejecutar({ empleadoId: req.params.id, ...req.body });
  res.redirect(`/rrhh/liquidaciones/${liq.id}`);
};

export const detalleLiquidacion = async (req, res) => {
  const liq = await obtenerLiquidacion.ejecutar(req.params.liquidacionId);
  res.render('rrhh/liquidaciones/detalle', {
    title: `Liquidación ${liq.periodo}`, extraCss: EXTRA_CSS,
    breadcrumb: [...BREADCRUMB_BASE, { label: `Liquidación #${liq.id}`, href: `/rrhh/liquidaciones/${liq.id}` }],
    liq,
  });
};

export const cambiarEstadoLiquidacionPost = async (req, res) => {
  await cambiarEstadoLiquidacion.ejecutar(req.params.liquidacionId, req.body.estado, { fechaPago: req.body.fechaPago || null });
  res.redirect(`/rrhh/liquidaciones/${req.params.liquidacionId}`);
};

// ── Imprimir liquidación (PDF) ─────────────────────────────────────────────

export const imprimirLiquidacion = async (req, res) => {
  try {
    const liq = await obtenerLiquidacion.ejecutar(req.params.liquidacionId);
    if (!liq) return res.status(404).send('Liquidación no encontrada.');
    const empresa = await obtenerEmpresa.ejecutar();

    const plantillas = await plantillaRepo.listar();
    const plantilla = plantillas.find((p) => p.tipo === 'liquidacion_sueldo' && p.esDefault && p.activa)
      ?? plantillas.find((p) => p.tipo === 'liquidacion_sueldo' && p.activa);

    if (!plantilla) return res.status(404).send('Sin plantilla de liquidación configurada.');

    const fmt = (v) => Number(v).toLocaleString('es-CL', { maximumFractionDigits: 0 });
    const periodoLabel = String(liq.periodo).slice(0, 4) + '-' + String(liq.periodo).slice(4, 6);

    const datos = {
      empresa,
      liquidacion: {
        ...liq,
        periodo: periodoLabel,
        empleadoNombre: liq.empleado?.nombreCompleto ?? `Empleado #${liq.empleadoId}`,
        empleadoRut: liq.empleado?.rut ?? '',
        empleadoCargo: liq.empleado?.cargo ?? '',
        sueldoBaseFmt: fmt(liq.sueldoBase),
        totalHaberesFmt: fmt(liq.totalHaberes),
        totalDescuentosFmt: fmt(liq.totalDescuentos),
        montoLiquidoFmt: fmt(liq.montoLiquido),
      },
    };

    const html = ejs.render(plantilla.contenidoEjs, datos, { escape: (s) => String(s ?? '') });
    
    // Guardar documento (segundo plano)
    guardarDocumento.ejecutar({
      tipo: 'liquidacion_sueldo', referenciaId: liq.id,
      referenciaNombre: `Liquidación ${liq.empleado?.nombreCompleto || liq.empleadoId} ${periodoLabel}`,
      contenidoHtml: html, generadoPor: req.session?.usuario?.id,
    }).then(async (doc) => {
      if (doc) { liq.documentoId = doc.id; await liquidacionRepo.guardar(liq); }
    }).catch(e => console.error(e));

    // Generar PDF real
    const pdfBuffer = await PdfGenerator.generate(html);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename=liquidacion-${liq.periodo}-${liq.empleadoId}.pdf`);
    res.send(pdfBuffer);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al generar PDF: ' + err.message);
  }
};

// ── Exportación Empleados ────────────────────────────────────────────────────

export const exportarEmpleadosExcel = async (req, res) => {
  const { estado, departamento } = req.query;
  const empleados = await listarEmpleados.ejecutar({ estado, departamento });

  const data = empleados.map(e => ({
    RUT: e.rut,
    Nombre: e.nombre,
    'Apellido Paterno': e.apellidoPaterno,
    'Apellido Materno': e.apellidoMaterno || '',
    Email: e.email,
    Teléfono: e.telefono || '',
    Cargo: e.cargo,
    Departamento: e.departamento,
    'Fecha Ingreso': e.fechaIngreso,
    Estado: e.estado,
    'Sueldo Base': e.sueldoBase
  }));

  await ExportService.toExcel(res, data, 'empleados', 'empleados');
};

export const exportarEmpleadosPdf = async (req, res) => {
  const { estado, departamento } = req.query;
  const empleados = await listarEmpleados.ejecutar({ estado, departamento });

  const resumen = {
    total: empleados.length,
    activos: empleados.filter((e) => e.estado === 'activo').length,
    licencia: empleados.filter((e) => e.estado === 'licencia').length,
    inactivos: empleados.filter((e) => e.estado === 'inactivo').length,
    totalSueldoBase: empleados.filter(e => e.estado === 'activo').reduce((sum, e) => sum + e.sueldoBase, 0)
  };

  const html = await new Promise((resolve, reject) => {
    res.render('rrhh/lista', {
      title: 'Empleados',
      empleados,
      resumen,
      filtros: { estado, departamento },
      isPrint: true,
      layout: false
    }, (err, html) => {
      if (err) reject(err);
      else resolve(html);
    });
  });

  await ExportService.toPdf(res, html, 'empleados');
};

// ── Exportación Liquidaciones ────────────────────────────────────────────────

export const exportarLiquidacionesExcel = async (req, res) => {
  const { mes, anio, estado } = req.query;
  const mesActual = mes ? parseInt(mes) : new Date().getMonth() + 1;
  const anioActual = anio ? parseInt(anio) : new Date().getFullYear();

  const liquidaciones = await listarLiquidaciones.ejecutar({ 
    mes: mesActual,
    anio: anioActual,
    estado: estado || null 
  });

  const data = liquidaciones.map(l => ({
    Periodo: l.periodo,
    Empleado: l.empleado?.nombreCompleto || l.empleadoId,
    RUT: l.empleado?.rut || '-',
    'Sueldo Base': l.sueldoBase,
    'Total Haberes': l.totalHaberes,
    'Total Descuentos': l.totalDescuentos,
    'Monto Líquido': l.montoLiquido,
    Estado: l.estado
  }));

  await ExportService.toExcel(res, data, 'liquidaciones', `liquidaciones_${mesActual}_${anioActual}`);
};

export const exportarLiquidacionesPdf = async (req, res) => {
  const { mes, anio, estado } = req.query;
  const mesActual = mes ? parseInt(mes) : new Date().getMonth() + 1;
  const anioActual = anio ? parseInt(anio) : new Date().getFullYear();

  const liquidaciones = await listarLiquidaciones.ejecutar({ 
    mes: mesActual,
    anio: anioActual,
    estado: estado || null 
  });

  const metrics = liquidaciones.reduce((acc, l) => {
    acc.totalLiquid += l.montoLiquido;
    acc.totalHaberes += l.totalHaberes;
    acc.totalDescuentos += l.totalDescuentos;
    return acc;
  }, { totalLiquid: 0, totalHaberes: 0, totalDescuentos: 0 });

  const resumen = {
    total: liquidaciones.length,
    borrador: liquidaciones.filter(l => l.estado === 'borrador').length,
    emitida: liquidaciones.filter(l => l.estado === 'emitida').length,
    pagada: liquidaciones.filter(l => l.estado === 'pagada').length,
    totalLiquid: metrics.totalLiquid,
    totalHaberes: metrics.totalHaberes,
    totalDescuentos: metrics.totalDescuentos
  };

  const html = await new Promise((resolve, reject) => {
    res.render('rrhh/liquidaciones/lista', {
      title: 'Liquidaciones de Sueldo',
      liquidaciones,
      resumen,
      filtros: { mes: mesActual, anio: anioActual, estado },
      isPrint: true,
      layout: false
    }, (err, html) => {
      if (err) reject(err);
      else resolve(html);
    });
  });

  await ExportService.toPdf(res, html, `liquidaciones_${mesActual}_${anioActual}`);
};
