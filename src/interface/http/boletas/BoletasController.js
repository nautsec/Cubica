import ejs from 'ejs';
import { CrearBoleta } from '../../../application/boletas/CrearBoleta.js';
import { ListarBoletas } from '../../../application/boletas/ListarBoletas.js';
import { ObtenerBoleta } from '../../../application/boletas/ObtenerBoleta.js';
import { AnularBoleta } from '../../../application/boletas/AnularBoleta.js';
import { SequelizeBoletaRepository } from '../../../infrastructure/repositories/SequelizeBoletaRepository.js';
import { SequelizeClienteRepository } from '../../../infrastructure/repositories/SequelizeClienteRepository.js';
import { SequelizePlantillaRepository } from '../../../infrastructure/repositories/SequelizePlantillaRepository.js';
import { SequelizeEmpresaRepository } from '../../../infrastructure/repositories/SequelizeEmpresaRepository.js';
import { SequelizeProductoRepository } from '../../../infrastructure/repositories/SequelizeProductoRepository.js';
import { ObtenerEmpresa } from '../../../application/admin/ObtenerEmpresa.js';
import { GuardarDocumento } from '../../../application/documentos/GuardarDocumento.js';
import { SequelizeDocumentoRepository } from '../../../infrastructure/repositories/SequelizeDocumentoRepository.js';
import { ListarClientes } from '../../../application/clientes/ListarClientes.js';
import { DteValidationError } from '../../../domain/facturacion/errors/DteValidationError.js';
import { PdfGenerator } from '../../../infrastructure/services/PdfGenerator.js';
import { SincronizarVentas } from '../../../application/facturacion/SincronizarVentas.js';
import { SequelizeConfiguracionRepository } from '../../../infrastructure/repositories/SequelizeConfiguracionRepository.js';
import PluginRegistry from '../../../infrastructure/plugins/PluginRegistry.js';

const repo = new SequelizeBoletaRepository();
const clienteRepo = new SequelizeClienteRepository();
const plantillaRepo = new SequelizePlantillaRepository();
const empresaRepo = new SequelizeEmpresaRepository();
const productoRepo = new SequelizeProductoRepository();
const configRepo = new SequelizeConfiguracionRepository();

const obtenerEmpresa = new ObtenerEmpresa(empresaRepo);
const guardarDocumento = new GuardarDocumento(new SequelizeDocumentoRepository());
const listarBoletas = new ListarBoletas(repo);
const crearBoleta = new CrearBoleta(repo, empresaRepo, clienteRepo);
const obtenerBoleta = new ObtenerBoleta(repo);
const listarClientes = new ListarClientes(clienteRepo);
const sincronizarVentas = new SincronizarVentas(repo);

const BREADCRUMB_BASE = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Boletas', href: '/boletas' },
];

// ── Lista ────────────────────────────────────────────────────────────────────

export const lista = async (req, res) => {
  try {
    const { estado, mes, anio } = req.query;

    const mesActual = mes ? parseInt(mes) : new Date().getMonth() + 1;
    const anioActual = anio ? parseInt(anio) : new Date().getFullYear();

    const boletas = await listarBoletas.ejecutar({ 
      estado,
      mes: mesActual,
      anio: anioActual
    });

    const totalFacturado = boletas
      .filter(b => b.estado !== 'anulado')
      .reduce((sum, b) => sum + b.calcularTotal(), 0);

    const resumen = {
      total: boletas.length,
      emitidas: boletas.filter((b) => b.estado === 'pagado').length,
      anuladas: boletas.filter((b) => b.estado === 'anulado').length,
      totalFacturado
    };

    const boletasVm = boletas.map((b) => ({
      ...b,
      totalFormateado: b.calcularTotal().toLocaleString('es-CL', { minimumFractionDigits: 0 }),
      esLegal: !!b.folioDte
    }));

    const plugin = await PluginRegistry.getPlugin(configRepo);
    const queryStr = new URLSearchParams(req.query).toString();

    res.render('boletas/lista', {
      title: 'Boletas Electrónicas',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Listado', href: '/boletas' }],
      boletas: boletasVm,
      resumen,
      filtros: { 
        estado: estado ?? '',
        mes: mesActual,
        anio: anioActual
      },
      pluginActivo: !!plugin,
      pluginNombre: plugin?.getNombre() ?? null,
      queryStr
    });
  } catch (err) {
    console.error('[boletas/lista]', err.message);
    res.status(500).render('errors/500', { title: 'Error', mensaje: err.message });
  }
};

// ── Formulario crear ─────────────────────────────────────────────────────────

export const formularioCrear = async (_req, res) => {
  try {
    const clientes = await listarClientes.ejecutar({ estado: 'activo' });
    const productos = await productoRepo.listar();
    res.render('boletas/crear', {
      title: 'Nueva Boleta',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Nueva Boleta', href: '/boletas/nueva' }],
      clientes,
      productos,
      errores: [],
    });
  } catch (err) {
    console.error('[boletas/formularioCrear]', err.message);
    res.redirect('/boletas');
  }
};

// ── Crear ────────────────────────────────────────────────────────────────────

export const crear = async (req, res) => {
  const { clienteId, clienteNombre, items, notas } = req.body;

  // Parsear items enviados como campos indexados: items[0][descripcion], etc.
  const itemsArray = Array.isArray(items)
    ? items
    : Object.values(items ?? {}).map((i) => ({
      productoId: i.productoId ? Number(i.productoId) : null,
      descripcion: i.descripcion,
      cantidad: Number(i.cantidad),
      precioUnitario: Number(i.precioUnitario),
    }));

  const _renderForm = async (errores) => {
    const clientes = await listarClientes.ejecutar({ estado: 'activo' });
    const productos = await productoRepo.listar();
    return res.status(400).render('boletas/crear', {
      title: 'Nueva Boleta',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Nueva Boleta', href: '/boletas/nueva' }],
      clientes,
      productos,
      errores,
    });
  };

  if (!itemsArray.length) return _renderForm(['Debe agregar al menos un concepto.']);

  try {
    await crearBoleta.ejecutar({
      clienteId: clienteId ? Number(clienteId) : null,
      clienteNombre: clienteNombre?.trim() || 'Consumidor Final',
      items: itemsArray,
      notas: notas?.trim() || null,
    });
    res.redirect('/boletas?ok=creada');
  } catch (err) {
    console.error('[boletas/crear]', err.message);
    if (err instanceof DteValidationError) {
      return await _renderForm(err.errores);
    }
    await _renderForm([err.message]);
  }
};

// ── Detalle ──────────────────────────────────────────────────────────────────

export const detalle = async (req, res) => {
  try {
    const boleta = await obtenerBoleta.ejecutar(req.params.id);

    const netoFormateado = boleta.calcularNeto().toLocaleString('es-CL', { minimumFractionDigits: 0 });
    const ivaFormateado = boleta.calcularIva().toLocaleString('es-CL', { minimumFractionDigits: 0 });
    const totalFormateado = boleta.calcularTotal().toLocaleString('es-CL', { minimumFractionDigits: 0 });

    const itemsVm = boleta.items.map((item) => ({
      ...item,
      precioUnitarioFormateado: Number(item.precioUnitario).toLocaleString('es-CL', { minimumFractionDigits: 0 }),
      importeFormateado: (item.cantidad * item.precioUnitario).toLocaleString('es-CL', { minimumFractionDigits: 0 }),
    }));

    res.render('boletas/detalle', {
      title: `Boleta ${boleta.numero}`,
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: 'Listado', href: '/boletas' },
        { label: boleta.numero, href: `/boletas/${boleta.id}` },
      ],
      boleta,
      netoFormateado,
      ivaFormateado,
      totalFormateado,
      itemsVm,
      query: req.query,
    });
  } catch (err) {
    console.error('[boletas/detalle]', err.message);
    res.status(404).render('404', { title: 'Boleta no encontrada' });
  }
};

// ── Imprimir boleta con plantilla ───────────────────────────────────────────

export const imprimir = async (req, res) => {
  try {
    const boleta = await obtenerBoleta.ejecutar(req.params.id);
    const empresa = await obtenerEmpresa.ejecutar();

    const plantillas = await plantillaRepo.listar();
    const plantilla = plantillas.find((p) => p.tipo === 'boleta' && p.esDefault && p.activa)
      ?? plantillas.find((p) => p.tipo === 'boleta' && p.activa);

    if (!plantilla) {
      return res.status(404).send(`
        <html><body style="font-family:sans-serif;padding:2rem">
          <h2>Sin plantilla configurada</h2>
          <p>No hay ninguna plantilla activa de tipo <strong>boleta</strong>.</p>
          <p>Ve a <a href="/admin/plantillas">Administración → Plantillas</a> para crear una.</p>
        </body></html>
      `);
    }

    const total = boleta.calcularTotal();
    const iva = boleta.calcularIva();
    const neto = boleta.calcularNeto();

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
      boleta: {
        numero: boleta.numero,
        clienteNombre: boleta.clienteNombre,
        clienteRut: boleta.rutReceptor
          ? `${boleta.rutReceptor}-${boleta.dvReceptor}`
          : null,
        estado: boleta.estado,
        fechaEmision: new Date(boleta.fechaEmision).toLocaleDateString('es-CL'),
        notas: boleta.notas ?? '',
        tipoDte: boleta.tipoDte,
        folioDte: boleta.folioDte,
      },
      items: boleta.items.map((item) => ({
        descripcion: item.descripcion,
        cantidad: item.cantidad,
        precioUnitario: item.precioUnitario,
      })),
      neto,
      iva,
      total,
    };

    const html = ejs.render(plantilla.contenidoEjs, datos, { escape: (s) => String(s ?? '') });
    // Persistir documento generado (fire-and-forget, no interrumpe la respuesta)
    guardarDocumento.ejecutar({
      tipo: 'boleta',
      referenciaId: boleta.id,
      referenciaNombre: `Boleta ${boleta.numero}`,
      contenidoHtml: html,
      generadoPor: req.session?.usuario?.id ?? null,
    }).catch((e) => console.error('[guardarDocumento boleta]', e.message));

    const pdfBuffer = await PdfGenerator.generate(html);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="Boleta_${boleta.numero}.pdf"`);
    res.send(pdfBuffer);
  } catch (err) {
    console.error('[imprimir boleta]', err.message);
    res.status(500).send(
      `<pre style="font-family:monospace;color:red;padding:1rem">Error al generar la impresión:\n${err.message}</pre>`
    );
  }
};

// ── Anular ───────────────────────────────────────────────────────────────────

export const anular = async (req, res) => {
  try {
    const uc = new AnularBoleta(repo);
    await uc.ejecutar(req.params.id);
    res.redirect(`/boletas/${req.params.id}?ok=anulada`);
  } catch (err) {
    console.error('[boletas/anular]', err.message);
    res.redirect(`/boletas/${req.params.id}?error=${encodeURIComponent(err.message)}`);
  }
};

// ── Integración con Plugins de Facturación (Facto, etc) ──────────────────────

export const sincronizar = async (req, res) => {
  try {
    const plugin = await PluginRegistry.getPlugin(configRepo);
    if (!plugin) {
      return res.status(400).json({ success: false, error: 'No hay ningún plugin de facturación activo.' });
    }

    const periodo = req.body.periodo || new Date().toISOString().slice(0, 7);
    const resultado = await sincronizarVentas.ejecutar({ periodo, plugin });

    res.json({ 
      success: true, 
      message: `Sincronización completada: ${resultado.insertados} nuevos, ${resultado.duplicados} ya existentes.`,
      data: resultado 
    });
  } catch (err) {
    console.error('[boletas/sincronizar]', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

export const emitirDte = async (req, res) => {
  try {
    const boleta = await obtenerBoleta.ejecutar(req.params.id);
    if (boleta.folioDte) {
      return res.status(400).json({ success: false, error: 'Esta boleta ya tiene un folio DTE asignado.' });
    }

    const plugin = await PluginRegistry.getPlugin(configRepo);
    if (!plugin) {
      return res.status(400).json({ success: false, error: 'No hay ningún plugin de facturación activo.' });
    }

    const resultado = await plugin.emitirDTE(boleta);
    if (resultado.success) {
      await repo.actualizarFolio(boleta.id, resultado.folio);
      res.json({ success: true, message: `DTE emitido exitosamente. Folio: ${resultado.folio}`, folio: resultado.folio });
    } else {
      res.status(500).json({ success: false, error: resultado.error });
    }
  } catch (err) {
    console.error('[boletas/emitirDte]', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

// ── Exportación ─────────────────────────────────────────────────────────────

export const exportarExcel = async (req, res) => {
  const { estado, mes, anio } = req.query;
  const mesActual = mes ? parseInt(mes) : new Date().getMonth() + 1;
  const anioActual = anio ? parseInt(anio) : new Date().getFullYear();

  const boletas = await listarBoletas.ejecutar({ estado, mes: mesActual, anio: anioActual });
  const empresa = await obtenerEmpresa.ejecutar();

  const data = {
    empresa,
    periodo: `${mesActual}/${anioActual}`,
    boletas: boletas.map(b => ({
      numero: b.numero,
      cliente: b.clienteNombre,
      emision: b.fechaEmision,
      total: b.calcularTotal(),
      estado: b.estado,
      folioDte: b.folioDte
    }))
  };

  await ExportService.toExcel(res, data, 'boletas', `boletas_${mesActual}_${anioActual}`);
};

export const exportarPdf = async (req, res) => {
  const { estado, mes, anio } = req.query;
  const mesActual = mes ? parseInt(mes) : new Date().getMonth() + 1;
  const anioActual = anio ? parseInt(anio) : new Date().getFullYear();

  const boletas = await listarBoletas.ejecutar({ estado, mes: mesActual, anio: anioActual });
  const empresa = await obtenerEmpresa.ejecutar();

  const totalFacturado = boletas
    .filter(b => b.estado !== 'anulado')
    .reduce((sum, b) => sum + b.calcularTotal(), 0);

  const resumen = {
    total: boletas.length,
    emitidas: boletas.filter((b) => b.estado === 'pagado').length,
    anuladas: boletas.filter((b) => b.estado === 'anulado').length,
    totalFacturado
  };

  const boletasVm = boletas.map((b) => ({
    ...b,
    totalFormateado: b.calcularTotal().toLocaleString('es-CL', { minimumFractionDigits: 0 }),
    esLegal: !!b.folioDte
  }));

  const html = await new Promise((resolve, reject) => {
    res.render('boletas/lista', {
      title: 'Boletas Electrónicas',
      boletas: boletasVm,
      resumen,
      filtros: { estado, mes: mesActual, anio: anioActual },
      empresa,
      isPrint: true,
      layout: false,
      pluginActivo: false,
      pluginNombre: null,
      queryStr: ''
    }, (err, html) => {
      if (err) reject(err);
      else resolve(html);
    });
  });

  await ExportService.toPdf(res, html, `boletas_${mesActual}_${anioActual}`);
};
