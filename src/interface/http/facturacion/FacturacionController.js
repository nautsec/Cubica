import ejs from 'ejs';
import { PdfGenerator } from '../../../infrastructure/services/PdfGenerator.js';
import { CrearFactura } from '../../../application/facturacion/CrearFactura.js';
import { ListarFacturas } from '../../../application/facturacion/ListarFacturas.js';
import { ObtenerFactura } from '../../../application/facturacion/ObtenerFactura.js';
import { CambiarEstadoFactura } from '../../../application/facturacion/CambiarEstadoFactura.js';
import { ActualizarFactura } from '../../../application/facturacion/ActualizarFactura.js';
import { SequelizeFacturaRepository } from '../../../infrastructure/repositories/SequelizeFacturaRepository.js';
import { SequelizeClienteRepository } from '../../../infrastructure/repositories/SequelizeClienteRepository.js';
import { SequelizeCuentaRepository } from '../../../infrastructure/repositories/SequelizeCuentaRepository.js';
import { SequelizeAsientoRepository } from '../../../infrastructure/repositories/SequelizeAsientoRepository.js';
import { SequelizePlantillaRepository } from '../../../infrastructure/repositories/SequelizePlantillaRepository.js';
import { SequelizeEmpresaRepository } from '../../../infrastructure/repositories/SequelizeEmpresaRepository.js';
import { ObtenerEmpresa } from '../../../application/admin/ObtenerEmpresa.js';
import { ListarClientes } from '../../../application/clientes/ListarClientes.js';
import { PdfGenerator } from '../../../infrastructure/services/PdfGenerator.js';
import { GuardarDocumento } from '../../../application/documentos/GuardarDocumento.js';
import { SequelizeDocumentoRepository } from '../../../infrastructure/repositories/SequelizeDocumentoRepository.js';
import { SequelizeConfiguracionRepository } from '../../../infrastructure/repositories/SequelizeConfiguracionRepository.js';
import PluginRegistry from '../../../infrastructure/plugins/PluginRegistry.js';

import { DteValidationError } from '../../../domain/facturacion/errors/DteValidationError.js';

const repo = new SequelizeFacturaRepository();
const clienteRepo = new SequelizeClienteRepository();
const plantillaRepo = new SequelizePlantillaRepository();
const empresaRepo = new SequelizeEmpresaRepository();
const configRepo = new SequelizeConfiguracionRepository();
const obtenerEmpresa = new ObtenerEmpresa(empresaRepo);
const guardarDocumento = new GuardarDocumento(new SequelizeDocumentoRepository());
const listarFacturas = new ListarFacturas(repo);
const crearFactura = new CrearFactura(repo, clienteRepo, empresaRepo);
const obtenerFactura = new ObtenerFactura(repo);
const actualizarFactura = new ActualizarFactura(repo, clienteRepo);
const listarClientes = new ListarClientes(clienteRepo);

const BREADCRUMB_BASE = [{ label: 'Dashboard', href: '/dashboard' }, { label: 'Facturación', href: '/facturacion' }];

export const lista = async (req, res) => {
  const { estado } = req.query;
  const facturas = await listarFacturas.ejecutar({ estado });

  const resumen = {
    total: facturas.length,
    pagado: facturas.filter((f) => f.estado === 'pagado').length,
    pendiente: facturas.filter((f) => f.estado === 'pendiente').length,
    vencido: facturas.filter((f) => f.estado === 'vencido').length,
  };

  // Pre-computar totales por factura para no llamar métodos de dominio en la vista
  const facturasVm = facturas.map((f) => ({
    ...f,
    totalFormateado: f.calcularTotal().toLocaleString('es-CL', { minimumFractionDigits: 0, maximumFractionDigits: 0 }),
  }));

  const plugin = await PluginRegistry.getPlugin(configRepo);

  res.render('facturacion/lista', {
    title: 'Facturas',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Listado', href: '/facturacion' }],
    facturas: facturasVm,
    resumen,
    filtroEstado: estado ?? '',
    pluginActivo: !!plugin,
    pluginNombre: plugin?.getNombre() ?? null,
  });
};

export const formularioCrear = async (_req, res) => {
  const clientes = await listarClientes.ejecutar({ estado: 'activo' });
  res.render('facturacion/crear', {
    title: 'Nueva Factura',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Nueva Factura', href: '/facturacion/nueva' }],
    clientes,
    errores: [],
  });
};

export const crear = async (req, res) => {
  const { clienteId, clienteNombre, fechaVencimiento, items } = req.body;

  // Validar boundary
  if (!clienteId || !clienteNombre?.trim()) {
    const clientes = await listarClientes.ejecutar({ estado: 'activo' });
    return res.status(400).render('facturacion/crear', {
      title: 'Nueva Factura',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Nueva Factura', href: '/facturacion/nueva' }],
      clientes,
      errores: ['El cliente es obligatorio.'],
    });
  }

  // Parsear items enviados como campos indexados: items[0][descripcion], etc.
  const itemsArray = Array.isArray(items)
    ? items
    : Object.values(items ?? {}).map((i) => ({
      descripcion: i.descripcion,
      cantidad: Number(i.cantidad),
      precioUnitario: Number(i.precioUnitario),
    }));

  if (!itemsArray.length) {
    const clientes = await listarClientes.ejecutar({ estado: 'activo' });
    return res.status(400).render('facturacion/crear', {
      title: 'Nueva Factura',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Nueva Factura', href: '/facturacion/nueva' }],
      clientes,
      errores: ['Debe agregar al menos un concepto.'],
    });
  }

  try {
    const dto = {
      clienteId: Number(clienteId),
      clienteNombre,
      fechaVencimiento: new Date(fechaVencimiento),
      items: itemsArray,
    };
    await crearFactura.ejecutar(dto);
    res.redirect('/facturacion');
  } catch (err) {
    console.error('[crear]', err.message);
    const clientes = await listarClientes.ejecutar({ estado: 'activo' });
    
    let errores = [err.message];
    if (err instanceof DteValidationError) {
      errores = err.errores;
    }

    res.status(422).render('facturacion/crear', {
      title: 'Nueva Factura',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Nueva Factura', href: '/facturacion/nueva' }],
      clientes,
      errores,
    });
  }
};

export const detalle = async (req, res) => {
  try {
    const factura = await obtenerFactura.ejecutar(req.params.id);

    // Cargar datos completos del cliente (puede ser null si fue eliminado)
    const cliente = factura.clienteId ? await clienteRepo.buscarPorId(factura.clienteId) : null;

    // Pre-computar valores de dominio para que la vista no llame métodos directamente
    const subtotalFormateado = factura.calcularSubtotal().toLocaleString('es-CL', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
    const ivaFormateado = factura.calcularIva().toLocaleString('es-CL', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
    const totalFormateado = factura.calcularTotal().toLocaleString('es-CL', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
    const estaVencida = factura.estaVencida();
    const itemsVm = factura.items.map((item) => ({
      ...item,
      importeFormateado: (item.cantidad * item.precioUnitario).toLocaleString('es-CL', { minimumFractionDigits: 0, maximumFractionDigits: 0 }),
      precioUnitarioFormateado: Number(item.precioUnitario).toLocaleString('es-CL', { minimumFractionDigits: 0, maximumFractionDigits: 0 }),
    }));

    res.render('facturacion/detalle', {
      title: `Factura ${factura.numero}`,
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: 'Listado', href: '/facturacion' },
        { label: factura.numero, href: `/facturacion/${factura.id}` },
      ],
      factura,
      cliente,
      subtotalFormateado,
      ivaFormateado,
      totalFormateado,
      estaVencida,
      itemsVm,
      query: req.query,
    });
  } catch (err) {
    console.error('[detalle factura]', err.message);
    res.status(404).render('404', { title: 'Factura no encontrada' });
  }
};

export const pagar = async (req, res) => {
  try {
    const facturaRepo = new SequelizeFacturaRepository();
    const uc = new CambiarEstadoFactura(facturaRepo);
    await uc.ejecutar({ facturaId: req.params.id, accion: 'pagar' });
    res.redirect(`/facturacion/${req.params.id}?ok=pagada`);
  } catch (err) {
    console.error('[pagar]', err.message);
    res.redirect(`/facturacion/${req.params.id}?error=${encodeURIComponent(err.message)}`);
  }
};

export const anular = async (req, res) => {
  try {
    const facturaRepo = new SequelizeFacturaRepository();
    const uc = new CambiarEstadoFactura(facturaRepo);
    await uc.ejecutar({ facturaId: req.params.id, accion: 'anular' });
    res.redirect(`/facturacion/${req.params.id}?ok=anulada`);
  } catch (err) {
    console.error('[anular]', err.message);
    res.redirect(`/facturacion/${req.params.id}?error=${encodeURIComponent(err.message)}`);
  }
};

export const formularioEditar = async (req, res) => {
  try {
    const factura = await obtenerFactura.ejecutar(req.params.id);
    if (factura.estado !== 'pendiente') {
      return res.redirect(`/facturacion/${req.params.id}?error=${encodeURIComponent('Solo se pueden editar facturas en estado pendiente.')}`);
    }
    const clientes = await listarClientes.ejecutar({ estado: 'activo' });
    res.render('facturacion/editar', {
      title: `Editar Factura ${factura.numero}`,
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: 'Listado', href: '/facturacion' },
        { label: factura.numero, href: `/facturacion/${factura.id}` },
        { label: 'Editar', href: `/facturacion/${factura.id}/editar` },
      ],
      factura,
      clientes,
      errores: [],
    });
  } catch (err) {
    console.error('[formularioEditar]', err.message);
    res.redirect('/facturacion');
  }
};

export const editar = async (req, res) => {
  const { id } = req.params;
  const { clienteId, clienteNombre, fechaEmision, fechaVencimiento, notas, items } = req.body;

  const itemsArray = Array.isArray(items)
    ? items
    : Object.values(items ?? {}).map((i) => ({
      descripcion: i.descripcion,
      cantidad: Number(i.cantidad),
      precioUnitario: Number(i.precioUnitario),
    }));

  try {
    await actualizarFactura.ejecutar(id, {
      clienteId: Number(clienteId),
      clienteNombre,
      fechaEmision,
      fechaVencimiento,
      items: itemsArray,
      notas,
    });
    res.redirect(`/facturacion/${id}?ok=editada`);
  } catch (err) {
    console.error('[editar]', err.message);
    try {
      const factura = await obtenerFactura.ejecutar(id);
      const clientes = await listarClientes.ejecutar({ estado: 'activo' });
      res.status(422).render('facturacion/editar', {
        title: `Editar Factura ${factura.numero}`,
        breadcrumb: [
          ...BREADCRUMB_BASE,
          { label: 'Listado', href: '/facturacion' },
          { label: factura.numero, href: `/facturacion/${factura.id}` },
          { label: 'Editar', href: `/facturacion/${factura.id}/editar` },
        ],
        factura,
        clientes,
        errores: [err.message],
      });
    } catch {
      res.redirect('/facturacion');
    }
  }
};

// ── Imprimir factura con plantilla ───────────────────────────────────────────

export const imprimir = async (req, res) => {
  try {
    const factura = await obtenerFactura.ejecutar(req.params.id);
    const empresa = await obtenerEmpresa.ejecutar();

    // Buscar plantilla default de tipo factura
    const plantillas = await plantillaRepo.listar();
    const plantilla = plantillas.find((p) => p.tipo === 'factura' && p.esDefault && p.activa)
      ?? plantillas.find((p) => p.tipo === 'factura' && p.activa);

    if (!plantilla) {
      return res.status(404).send(`
        <html><body style="font-family:sans-serif;padding:2rem">
          <h2>Sin plantilla configurada</h2>
          <p>No hay ninguna plantilla activa de tipo <strong>factura</strong>.</p>
          <p>Ve a <a href="/admin/plantillas">Administración → Plantillas</a> para crear una.</p>
        </body></html>
      `);
    }

    const subtotal = factura.calcularSubtotal();
    const iva = Math.round(factura.calcularIva());
    const total = subtotal + iva;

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
      factura: {
        numero: factura.numero,
        clienteNombre: factura.clienteNombre,
        clienteRut: factura.rutReceptor
          ? `${factura.rutReceptor}-${factura.dvReceptor}`
          : null,
        estado: factura.estado,
        fechaEmision: new Date(factura.fechaEmision).toLocaleDateString('es-CL'),
        fechaVencimiento: new Date(factura.fechaVencimiento).toLocaleDateString('es-CL'),
        notas: factura.notas ?? '',
        tipoDte: factura.tipoDte,
        folioDte: factura.folioDte,
      },
      items: factura.items.map((item) => ({
        descripcion: item.descripcion,
        cantidad: item.cantidad,
        precioUnitario: item.precioUnitario,
      })),
      subtotal,
      iva,
      total,
    };

    const html = ejs.render(plantilla.contenidoEjs, datos, { escape: (s) => String(s ?? '') });

    // Persistir documento generado (fire-and-forget)
    guardarDocumento.ejecutar({
      tipo: 'factura',
      referenciaId: factura.id,
      referenciaNombre: `Factura ${factura.numero}`,
      contenidoHtml: html,
      generadoPor: req.session?.usuario?.id ?? null,
    }).catch((e) => console.error('[guardarDocumento factura]', e.message));

    const pdfBuffer = await PdfGenerator.generate(html);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="Factura_${factura.numero}.pdf"`);
    res.send(pdfBuffer);
  } catch (err) {
    console.error('[imprimir factura]', err.message);
    res.status(500).send(
      `<pre style="font-family:monospace;color:red;padding:1rem">Error al generar la impresión:\n${err.message}</pre>`
    );
  }
};

