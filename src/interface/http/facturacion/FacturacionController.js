import { CrearFactura } from '../../../application/facturacion/CrearFactura.js';
import { ListarFacturas } from '../../../application/facturacion/ListarFacturas.js';
import { ObtenerFactura } from '../../../application/facturacion/ObtenerFactura.js';
import { ConsultarEstadoDte } from '../../../application/facturacion/ConsultarEstadoDte.js';
import { CambiarEstadoFactura } from '../../../application/facturacion/CambiarEstadoFactura.js';
import { SequelizeFacturaRepository } from '../../../infrastructure/repositories/SequelizeFacturaRepository.js';
import { SequelizeClienteRepository } from '../../../infrastructure/repositories/SequelizeClienteRepository.js';
import { SequelizeCuentaRepository } from '../../../infrastructure/repositories/SequelizeCuentaRepository.js';
import { SequelizeAsientoRepository } from '../../../infrastructure/repositories/SequelizeAsientoRepository.js';
import { ListarClientes } from '../../../application/clientes/ListarClientes.js';

const repo = new SequelizeFacturaRepository();
const clienteRepo = new SequelizeClienteRepository();
const listarFacturas = new ListarFacturas(repo);
const crearFactura = new CrearFactura(repo);
const obtenerFactura = new ObtenerFactura(repo);
const listarClientes = new ListarClientes(clienteRepo);

// Config DTE — token y RUT emisor se configuran por env vars
const consultarEstadoDte = new ConsultarEstadoDte(repo, {
  rutEmisor: process.env.SII_RUT_EMISOR ?? '',
  dvEmisor: process.env.SII_DV_EMISOR ?? '',
  token: process.env.SII_TOKEN ?? '',
  produccion: process.env.SII_PRODUCCION === 'true',
});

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

  res.render('facturacion/lista', {
    title: 'Facturas',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Listado', href: '/facturacion' }],
    facturas,
    resumen,
    filtroEstado: estado ?? '',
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

  // Parsear items enviados como campos indexados: items[0][descripcion], etc.
  const itemsArray = Array.isArray(items)
    ? items
    : Object.values(items ?? {}).map((i) => ({
      descripcion: i.descripcion,
      cantidad: Number(i.cantidad),
      precioUnitario: Number(i.precioUnitario),
    }));

  const dto = {
    clienteId: Number(clienteId),
    clienteNombre,
    fechaVencimiento: new Date(fechaVencimiento),
    items: itemsArray,
  };

  await crearFactura.ejecutar(dto);
  res.redirect('/facturacion');
};

export const detalle = async (req, res) => {
  const factura = await obtenerFactura.ejecutar(req.params.id);
  const tokenConfigurado = !!(process.env.SII_TOKEN && process.env.SII_RUT_EMISOR);
  res.render('facturacion/detalle', {
    title: `Factura ${factura.numero}`,
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: 'Listado', href: '/facturacion' },
      { label: factura.numero, href: `/facturacion/${factura.id}` },
    ],
    factura,
    tokenConfigurado,
    query: req.query,
  });
};

export const pagar = async (req, res) => {
  try {
    const facturaRepo = new SequelizeFacturaRepository();
    const cuentaRepo = new SequelizeCuentaRepository();
    const asientoRepo = new SequelizeAsientoRepository();
    const uc = new CambiarEstadoFactura(facturaRepo, cuentaRepo, asientoRepo);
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
    const cuentaRepo = new SequelizeCuentaRepository();
    const asientoRepo = new SequelizeAsientoRepository();
    const uc = new CambiarEstadoFactura(facturaRepo, cuentaRepo, asientoRepo);
    await uc.ejecutar({ facturaId: req.params.id, accion: 'anular' });
    res.redirect(`/facturacion/${req.params.id}?ok=anulada`);
  } catch (err) {
    console.error('[anular]', err.message);
    res.redirect(`/facturacion/${req.params.id}?error=${encodeURIComponent(err.message)}`);
  }
};

export const consultarDte = async (req, res) => {
  try {
    if (!process.env.SII_TOKEN || !process.env.SII_RUT_EMISOR) {
      req.session = req.session ?? {};
      return res.redirect(`/facturacion/${req.params.id}?error=token_no_configurado`);
    }
    await consultarEstadoDte.ejecutar(req.params.id);
    res.redirect(`/facturacion/${req.params.id}?ok=dte_consultado`);
  } catch (err) {
    console.error('[consultarDte]', err.message);
    res.redirect(`/facturacion/${req.params.id}?error=${encodeURIComponent(err.message)}`);
  }
};
