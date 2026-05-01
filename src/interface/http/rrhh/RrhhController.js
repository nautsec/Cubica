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
// Integración previsión social
import { SequelizeAfpRepository } from '../../../infrastructure/repositories/SequelizeAfpRepository.js';
import { SequelizeIsapreRepository } from '../../../infrastructure/repositories/SequelizeIsapreRepository.js';
import { SequelizePlantillaRepository } from '../../../infrastructure/repositories/SequelizePlantillaRepository.js';
import { SequelizeEmpresaRepository } from '../../../infrastructure/repositories/SequelizeEmpresaRepository.js';
import { ObtenerEmpresa } from '../../../application/admin/ObtenerEmpresa.js';
import { GuardarDocumento } from '../../../application/documentos/GuardarDocumento.js';
import { SequelizeDocumentoRepository } from '../../../infrastructure/repositories/SequelizeDocumentoRepository.js';
import { ListarAfps } from '../../../application/rrhh/ListarAfps.js';
import { ListarIsapres } from '../../../application/rrhh/ListarIsapres.js';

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

export const formularioCrear = async (_req, res) => {
  // Cargar AFP e Isapres activas para los selectores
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

  // Validaciones de previsión social
  const errores = [];

  if (tipoPrevision === 'isapre') {
    if (!isapreId || isapreId === '') {
      errores.push('Debe seleccionar una Isapre cuando el tipo de previsión es Isapre');
    }
    if (!planIsapre || planIsapre.trim() === '') {
      errores.push('Debe especificar el plan contratado con la Isapre');
    }
    if (!cotizacionPactadaIsapre || Number(cotizacionPactadaIsapre) < 7) {
      errores.push('La cotización pactada con Isapre debe ser igual o mayor al 7%');
    }
  }

  if (errores.length > 0) {
    const afps = await listarAfps.ejecutar({ estado: 'activa' });
    const isapres = await listarIsapres.ejecutar({ estado: 'activa' });
    return res.status(400).render('rrhh/crear', {
      title: 'Nuevo Empleado',
      extraCss: EXTRA_CSS,
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Nuevo empleado', href: '/rrhh/nuevo' }],
      departamentos: DEPARTAMENTOS,
      afps,
      isapres,
      errores,
    });
  }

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
    // Previsión social
    afpId: afpId ? Number(afpId) : null,
    tipoPrevision: tipoPrevision || 'fonasa',
    isapreId: tipoPrevision === 'isapre' && isapreId ? Number(isapreId) : null,
    planIsapre: tipoPrevision === 'isapre' ? planIsapre : null,
    cotizacionPactadaIsapre: tipoPrevision === 'isapre' && cotizacionPactadaIsapre ? Number(cotizacionPactadaIsapre) / 100 : null,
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

  // Cargar AFP e Isapres para los selectores
  const afps = await listarAfps.ejecutar({ estado: 'activa' });
  const isapres = await listarIsapres.ejecutar({ estado: 'activa' });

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
    afps,
    isapres,
    errores: [],
  });
};

export const actualizar = async (req, res) => {
  const {
    rut, nombre, apellidoPaterno, apellidoMaterno, email, telefono,
    cargo, departamento, fechaIngreso, fechaSalida, estado, tipoContrato, sueldoBase,
    afpId, tipoPrevision, isapreId, planIsapre, cotizacionPactadaIsapre,
  } = req.body;

  // Validaciones de previsión social
  const errores = [];

  if (tipoPrevision === 'isapre') {
    if (!isapreId || isapreId === '') {
      errores.push('Debe seleccionar una Isapre cuando el tipo de previsión es Isapre');
    }
    if (!planIsapre || planIsapre.trim() === '') {
      errores.push('Debe especificar el plan contratado con la Isapre');
    }
    if (!cotizacionPactadaIsapre || Number(cotizacionPactadaIsapre) < 7) {
      errores.push('La cotización pactada con Isapre debe ser igual o mayor al 7%');
    }
  }

  if (errores.length > 0) {
    const empleado = await obtenerEmpleado.ejecutar(req.params.id);
    const afps = await listarAfps.ejecutar({ estado: 'activa' });
    const isapres = await listarIsapres.ejecutar({ estado: 'activa' });
    return res.status(400).render('rrhh/editar', {
      title: `Editar — ${empleado.nombre} ${empleado.apellidoPaterno}`,
      extraCss: EXTRA_CSS,
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: 'Listado', href: '/rrhh' },
        { label: 'Editar', href: `/rrhh/${req.params.id}/editar` },
      ],
      empleado,
      departamentos: DEPARTAMENTOS,
      afps,
      isapres,
      errores,
    });
  }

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
    // Previsión social
    afpId: afpId ? Number(afpId) : null,
    tipoPrevision: tipoPrevision || 'fonasa',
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
  const registros = await listarAsistencia.ejecutar({
    periodo: periodo || null,
    tipo: tipo || null,
  });

  res.render('rrhh/asistencia/global', {
    title: 'Asistencia',
    extraCss: EXTRA_CSS,
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Asistencia', href: '/rrhh/asistencia' },
    ],
    registros,
    filtroPeriodo: periodo ?? '',
    filtroTipo: tipo ?? '',
  });
};

export const listaAsistencia = async (req, res) => {
  const empleado = await obtenerEmpleado.ejecutar(req.params.id);
  if (!empleado) return res.status(404).render('404', { title: 'No encontrado', breadcrumb: BREADCRUMB_BASE });

  const { periodo } = req.query;
  const registros = await listarAsistencia.ejecutar({
    empleadoId: req.params.id,
    periodo: periodo || null,
  });

  res.render('rrhh/asistencia/lista', {
    title: `Asistencia — ${empleado.nombre} ${empleado.apellidoPaterno}`,
    extraCss: EXTRA_CSS,
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Listado', href: '/rrhh' },
      { label: `${empleado.nombre}`, href: `/rrhh/${empleado.id}` },
      { label: 'Asistencia', href: `/rrhh/${empleado.id}/asistencia` },
    ],
    empleado,
    registros,
    filtroPeriodo: periodo ?? '',
  });
};

export const formularioRegistrarAsistencia = async (req, res) => {
  const empleado = await obtenerEmpleado.ejecutar(req.params.id);
  if (!empleado) return res.status(404).render('404', { title: 'No encontrado', breadcrumb: BREADCRUMB_BASE });

  res.render('rrhh/asistencia/registrar', {
    title: `Registrar Asistencia — ${empleado.nombre} ${empleado.apellidoPaterno}`,
    extraCss: EXTRA_CSS,
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Listado', href: '/rrhh' },
      { label: `${empleado.nombre}`, href: `/rrhh/${empleado.id}` },
      { label: 'Asistencia', href: `/rrhh/${empleado.id}/asistencia` },
      { label: 'Registrar', href: `/rrhh/${empleado.id}/asistencia/registrar` },
    ],
    empleado,
    errores: [],
  });
};

export const registrarAsistenciaPost = async (req, res) => {
  const { fecha, tipo, horasExtra, observaciones } = req.body;
  await registrarAsistencia.ejecutar({
    empleadoId: req.params.id,
    fecha,
    tipo: tipo ?? 'presente',
    horasExtra: Number(horasExtra ?? 0),
    observaciones: observaciones || null,
  });
  res.redirect(`/rrhh/${req.params.id}/asistencia`);
};

// ── Liquidaciones ────────────────────────────────────────────────────────────

export const listaLiquidacionesGlobal = async (req, res) => {
  const { periodo, estado } = req.query;
  const liquidaciones = await listarLiquidaciones.ejecutar({ periodo: periodo || null, estado: estado || null });

  res.render('rrhh/liquidaciones/lista', {
    title: 'Liquidaciones de Sueldo',
    extraCss: EXTRA_CSS,
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Liquidaciones', href: '/rrhh/liquidaciones' },
    ],
    liquidaciones,
    filtroPeriodo: periodo ?? '',
    filtroEstado: estado ?? '',
  });
};

export const listaLiquidacionesEmpleado = async (req, res) => {
  const empleado = await obtenerEmpleado.ejecutar(req.params.id);
  if (!empleado) return res.status(404).render('404', { title: 'No encontrado', breadcrumb: BREADCRUMB_BASE });

  const liquidaciones = await listarLiquidaciones.ejecutar({ empleadoId: req.params.id });

  res.render('rrhh/liquidaciones/lista', {
    title: `Liquidaciones — ${empleado.nombre} ${empleado.apellidoPaterno}`,
    extraCss: EXTRA_CSS,
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Listado', href: '/rrhh' },
      { label: `${empleado.nombre}`, href: `/rrhh/${empleado.id}` },
      { label: 'Liquidaciones', href: `/rrhh/${empleado.id}/liquidaciones` },
    ],
    empleado,
    liquidaciones,
    filtroPeriodo: '',
    filtroEstado: '',
  });
};

export const formularioGenerarLiquidacion = async (req, res) => {
  const empleado = await obtenerEmpleado.ejecutar(req.params.id);
  if (!empleado) return res.status(404).render('404', { title: 'No encontrado', breadcrumb: BREADCRUMB_BASE });

  // Período actual por defecto: AAAAMM
  const ahora = new Date();
  const periodoDefault = `${ahora.getFullYear()}${String(ahora.getMonth() + 1).padStart(2, '0')}`;

  res.render('rrhh/liquidaciones/crear', {
    title: `Generar Liquidación — ${empleado.nombre} ${empleado.apellidoPaterno}`,
    extraCss: EXTRA_CSS,
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Listado', href: '/rrhh' },
      { label: `${empleado.nombre}`, href: `/rrhh/${empleado.id}` },
      { label: 'Liquidaciones', href: `/rrhh/${empleado.id}/liquidaciones` },
      { label: 'Generar', href: `/rrhh/${empleado.id}/liquidaciones/generar` },
    ],
    empleado,
    periodoDefault,
    errores: [],
  });
};

export const generarLiquidacionPost = async (req, res) => {
  const { periodo, diasHabiles, bonoProduccion, bonoAsistencia, otrosHaberes, montoImpuesto, otrosDescuentos, notas } = req.body;
  const liq = await generarLiquidacion.ejecutar({
    empleadoId: req.params.id,
    periodo,
    diasHabiles: Number(diasHabiles ?? 30),
    bonoProduccion: Number(bonoProduccion ?? 0),
    bonoAsistencia: Number(bonoAsistencia ?? 0),
    otrosHaberes: Number(otrosHaberes ?? 0),
    montoImpuesto: Number(montoImpuesto ?? 0),
    otrosDescuentos: Number(otrosDescuentos ?? 0),
    notas: notas || null,
  });
  res.redirect(`/rrhh/liquidaciones/${liq.id}`);
};

export const detalleLiquidacion = async (req, res) => {
  const liq = await obtenerLiquidacion.ejecutar(req.params.liquidacionId);
  res.render('rrhh/liquidaciones/detalle', {
    title: `Liquidación ${liq.periodo}`,
    extraCss: EXTRA_CSS,
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Liquidaciones', href: '/rrhh/liquidaciones' },
      { label: `Liquidación #${liq.id}`, href: `/rrhh/liquidaciones/${liq.id}` },
    ],
    liq,
  });
};

export const cambiarEstadoLiquidacionPost = async (req, res) => {
  const { estado, fechaPago } = req.body;
  await cambiarEstadoLiquidacion.ejecutar(
    req.params.liquidacionId,
    estado,
    { fechaPago: fechaPago || null },
  );
  res.redirect(`/rrhh/liquidaciones/${req.params.liquidacionId}`);
};

// ── Imprimir liquidación con plantilla ───────────────────────────────────────

export const imprimirLiquidacion = async (req, res) => {
  try {
    const liq = await obtenerLiquidacion.ejecutar(req.params.liquidacionId);
    if (!liq) {
      return res.status(404).send('<p style="font-family:sans-serif;color:red">Liquidación no encontrada.</p>');
    }
    const empresa = await obtenerEmpresa.ejecutar();

    const plantillas = await plantillaRepo.listar();
    const plantilla = plantillas.find((p) => p.tipo === 'liquidacion_sueldo' && p.esDefault && p.activa)
      ?? plantillas.find((p) => p.tipo === 'liquidacion_sueldo' && p.activa);

    if (!plantilla) {
      return res.status(404).send(`
        <html><body style="font-family:sans-serif;padding:2rem">
          <h2>Sin plantilla configurada</h2>
          <p>No hay ninguna plantilla activa de tipo <strong>liquidacion_sueldo</strong>.</p>
          <p>Ve a <a href="/admin/plantillas">Administración → Plantillas</a> para crear una.</p>
        </body></html>
      `);
    }

    const fmt = (v) => Number(v).toLocaleString('es-CL', { maximumFractionDigits: 0 });
    const periodoLabel = String(liq.periodo).slice(0, 4) + '-' + String(liq.periodo).slice(4, 6);

    const datos = {
      empresa: {
        nombre: empresa?.nombre ?? '',
        rut: empresa?.rut ?? '',
        giro: empresa?.giro ?? '',
        direccion: empresa?.direccion ?? '',
        ciudad: empresa?.ciudad ?? '',
        comuna: empresa?.comuna ?? '',
        region: empresa?.region ?? null,
        telefono: empresa?.telefono ?? null,
        email: empresa?.email ?? '',
        logoUrl: empresa?.logoUrl ?? null,
        sitioWeb: empresa?.sitioWeb ?? null,
        representanteLegal: empresa?.representanteLegal ?? null,
      },
      liquidacion: {
        periodo: periodoLabel,
        empleadoNombre: liq.empleado?.nombreCompleto ?? `Empleado #${liq.empleadoId}`,
        empleadoRut: liq.empleado?.rut ?? '',
        empleadoCargo: liq.empleado?.cargo ?? '',
        estado: liq.estado,
        fechaPago: liq.fechaPago ?? null,
        notas: liq.notas ?? '',
        sueldoBase: liq.sueldoBase,
        diasTrabajados: liq.diasTrabajados,
        diasHabiles: liq.diasHabiles,
        horasExtra: liq.horasExtra,
        valorHoraExtra: liq.valorHoraExtra,
        bonoProduccion: liq.bonoProduccion,
        bonoAsistencia: liq.bonoAsistencia,
        otrosHaberes: liq.otrosHaberes,
        montoAfp: liq.montoAfp,
        tasaAfp: liq.tasaAfp,
        montoSalud: liq.montoSalud,
        tasaSalud: liq.tasaSalud,
        montoImpuesto: liq.montoImpuesto,
        otrosDescuentos: liq.otrosDescuentos,
        totalHaberes: liq.totalHaberes,
        totalDescuentos: liq.totalDescuentos,
        montoLiquido: liq.montoLiquido,
        // Versiones formateadas (CLP sin decimales)
        sueldoBaseFmt: fmt(liq.sueldoBase),
        totalHaberesFmt: fmt(liq.totalHaberes),
        totalDescuentosFmt: fmt(liq.totalDescuentos),
        montoLiquidoFmt: fmt(liq.montoLiquido),
      },
    };

    const html = ejs.render(plantilla.contenidoEjs, datos, { escape: (s) => String(s ?? '') });
    // Persistir documento generado (fire-and-forget)
    guardarDocumento.ejecutar({
      tipo: 'liquidacion_sueldo',
      referenciaId: liq.id,
      referenciaNombre: `Liquidación ${liq.empleado?.nombreCompleto ?? `#${liq.empleadoId}`} ${periodoLabel}`,
      contenidoHtml: html,
      generadoPor: req.session?.usuario?.id ?? null,
    }).catch((e) => console.error('[guardarDocumento liquidacion]', e.message));
    res.send(html);
  } catch (err) {
    console.error('[imprimir liquidacion]', err.message);
    res.status(500).send(
      `<pre style="font-family:monospace;color:red;padding:1rem">Error al generar la impresión:\n${err.message}</pre>`
    );
  }
};
