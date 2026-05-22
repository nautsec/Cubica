import { SequelizeProductoRepository } from '../../../infrastructure/repositories/SequelizeProductoRepository.js';
import { SequelizeMovimientoRepository } from '../../../infrastructure/repositories/SequelizeMovimientoRepository.js';
import { ListarProductos } from '../../../application/inventario/ListarProductos.js';
import { CrearProducto } from '../../../application/inventario/CrearProducto.js';
import { ActualizarProducto } from '../../../application/inventario/ActualizarProducto.js';
import { ObtenerProducto } from '../../../application/inventario/ObtenerProducto.js';
import { RegistrarMovimiento } from '../../../application/inventario/RegistrarMovimiento.js';
import { SequelizeConfiguracionRepository } from '../../../infrastructure/repositories/SequelizeConfiguracionRepository.js';
import { SequelizeClienteRepository } from '../../../infrastructure/repositories/SequelizeClienteRepository.js';
import PluginRegistry from '../../../infrastructure/plugins/PluginRegistry.js';
import { ExportService } from '../../../infrastructure/services/ExportService.js';
import { SequelizeEmpresaRepository } from '../../../infrastructure/repositories/SequelizeEmpresaRepository.js';
import { ObtenerEmpresa } from '../../../application/admin/ObtenerEmpresa.js';

const productoRepo = new SequelizeProductoRepository();
const movimientoRepo = new SequelizeMovimientoRepository();
const configRepo = new SequelizeConfiguracionRepository();
const clienteRepo = new SequelizeClienteRepository();
const empresaRepo = new SequelizeEmpresaRepository();

const listarProductos = new ListarProductos(productoRepo);
const crearProducto = new CrearProducto(productoRepo, movimientoRepo);
const actualizarProducto = new ActualizarProducto(productoRepo);
const obtenerProducto = new ObtenerProducto(productoRepo, movimientoRepo);
const registrarMovimiento = new RegistrarMovimiento(productoRepo, movimientoRepo);
const obtenerEmpresa = new ObtenerEmpresa(empresaRepo);

const BREADCRUMB_BASE = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Inventario', href: '/inventario' },
];
const EXTRA_CSS = ['/css/inventario.css'];

// ── Lista ───────────────────────────────────────────────────────────────────

export const lista = async (req, res) => {
  const { categoria, stockBajo, buscar } = req.query;
  const productos = await listarProductos.ejecutar({
    categoria,
    stockBajo: stockBajo === '1',
    buscar,
  });

  const totalProductos = productos.length;
  const totalBajoStock = productos.filter((p) => p.stockBajo()).length;
  const valorTotalStock = productos.reduce((s, p) => s + p.valorStock(), 0);
  const categorias = [...new Set(productos.map((p) => p.categoria).filter(Boolean))].sort();

  res.render('inventario/lista', {
    title: 'Inventario',
    breadcrumb: BREADCRUMB_BASE,
    extraCss: EXTRA_CSS,
    productos,
    metricas: { totalProductos, totalBajoStock, valorTotalStock },
    categorias,
    filtros: { categoria, stockBajo, buscar },
    filtroStockBajo: stockBajo === '1',
    queryStr: new URLSearchParams(req.query).toString(),
    req
  });
};

// ── Exportación ─────────────────────────────────────────────────────────────

export const exportarExcel = async (req, res) => {
  try {
    const { categoria, stockBajo, buscar } = req.query;
    const productos = await listarProductos.ejecutar({
      categoria,
      stockBajo: stockBajo === '1',
      buscar,
    });

    const totalProductos = productos.length;
    const valorTotalStock = productos.reduce((s, p) => s + p.valorStock(), 0);
    const empresa = await obtenerEmpresa.ejecutar();
    const fecha = new Date().toLocaleDateString('es-CL');

    const data = {
      productos: productos.map(p => ({
        codigo: p.codigo,
        nombre: p.nombre,
        categoria: p.categoria || 'Sin categoría',
        unidad: p.unidad,
        stockActual: p.stockActual,
        precioCompra: p.precioCompra,
        precioVenta: p.precioVenta,
        valorTotal: p.valorStock()
      })),
      resumen: {
        totalProductos,
        valorTotalStock
      },
      empresa,
      fecha
    };

    await ExportService.toExcel(res, data, 'inventario', 'valorizacion_inventario');
  } catch (err) {
    console.error('[exportarExcel]', err.message);
    res.redirect('/inventario?error=Error+al+exportar+Excel');
  }
};

export const exportarPdf = async (req, res) => {
  try {
    const { categoria, stockBajo, buscar } = req.query;
    const productos = await listarProductos.ejecutar({
      categoria,
      stockBajo: stockBajo === '1',
      buscar,
    });

    const totalProductos = productos.length;
    const totalBajoStock = productos.filter((p) => p.stockBajo()).length;
    const valorTotalStock = productos.reduce((s, p) => s + p.valorStock(), 0);
    const categorias = [...new Set(productos.map((p) => p.categoria).filter(Boolean))].sort();
    const empresa = await obtenerEmpresa.ejecutar();

    const html = await new Promise((resolve, reject) => {
      res.render('inventario/lista', {
        title: 'Reporte de Inventario',
        productos,
        metricas: { totalProductos, totalBajoStock, valorTotalStock },
        categorias,
        filtros: { categoria, stockBajo, buscar },
        filtroStockBajo: stockBajo === '1',
        empresa,
        isPrint: true,
        layout: false
      }, (err, html) => {
        if (err) reject(err);
        else resolve(html);
      });
    });

    await ExportService.toPdf(res, html, 'valorizacion_inventario');
  } catch (err) {
    console.error('[exportarPdf]', err.message);
    res.redirect('/inventario?error=Error+al+exportar+PDF');
  }
};

// ── Formulario crear ─────────────────────────────────────────────────────────

export const formularioCrear = (_req, res) => {
  res.render('inventario/crear', {
    title: 'Nuevo Producto',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Nuevo Producto', href: '/inventario/nuevo' }],
    extraCss: EXTRA_CSS,
    errores: [],
    datos: {},
  });
};

export const crear = async (req, res) => {
  const { nombre, descripcion, unidad, categoria, precioCompra, precioVenta, stockInicial, stockMinimo } = req.body;
  try {
    await crearProducto.ejecutar({ nombre, descripcion, unidad, categoria, precioCompra, precioVenta, stockInicial, stockMinimo });
    res.redirect('/inventario');
  } catch (err) {
    res.render('inventario/crear', {
      title: 'Nuevo Producto',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Nuevo Producto', href: '/inventario/nuevo' }],
      extraCss: EXTRA_CSS,
      errores: [err.message],
      datos: req.body,
    });
  }
};

// ── Detalle ─────────────────────────────────────────────────────────────────

export const detalle = async (req, res) => {
  try {
    const { producto, movimientos } = await obtenerProducto.ejecutar(req.params.id);
    res.render('inventario/detalle', {
      title: producto.nombre,
      breadcrumb: [...BREADCRUMB_BASE, { label: producto.nombre, href: `/inventario/${producto.id}` }],
      extraCss: EXTRA_CSS,
      producto,
      movimientos,
      error: req.query.error ?? null,
      ok: req.query.ok ?? null,
    });
  } catch {
    res.redirect('/inventario');
  }
};

// ── Formulario editar ────────────────────────────────────────────────────────

export const formularioEditar = async (req, res) => {
  try {
    const { producto } = await obtenerProducto.ejecutar(req.params.id);
    res.render('inventario/editar', {
      title: `Editar: ${producto.nombre}`,
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Editar', href: `/inventario/${producto.id}/editar` }],
      extraCss: EXTRA_CSS,
      producto,
      errores: [],
    });
  } catch {
    res.redirect('/inventario');
  }
};

export const editar = async (req, res) => {
  const id = req.params.id;
  const { codigo, nombre, descripcion, unidad, categoria, precioCompra, precioVenta, stockMinimo } = req.body;
  try {
    await actualizarProducto.ejecutar(id, { codigo, nombre, descripcion, unidad, categoria, precioCompra, precioVenta, stockMinimo });
    res.redirect(`/inventario/${id}`);
  } catch (err) {
    const { producto } = await obtenerProducto.ejecutar(id).catch(() => ({ producto: req.body }));
    res.render('inventario/editar', {
      title: 'Editar Producto',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Editar', href: `/inventario/${id}/editar` }],
      extraCss: EXTRA_CSS,
      producto: { ...producto, id },
      errores: [err.message],
    });
  }
};

// ── Registrar movimiento ─────────────────────────────────────────────────────

export const registrarMovimientoAction = async (req, res) => {
  const id = req.params.id;
  const { tipo, cantidad, motivo, referencia, proyectoId } = req.body;
  try {
    await registrarMovimiento.ejecutar({
      productoId: id,
      tipo,
      cantidad,
      motivo,
      referencia,
      proyectoId: proyectoId || null,
    });
    res.redirect(`/inventario/${id}?ok=Movimiento+registrado`);
  } catch (err) {
    res.redirect(`/inventario/${id}?error=${encodeURIComponent(err.message)}`);
  }
};

// ── Eliminar ─────────────────────────────────────────────────────────────────

export const eliminar = async (req, res) => {
  try {
    await productoRepo.eliminar(Number(req.params.id));
  } catch { /* ignorar */ }
  res.redirect('/inventario');
};

// ── Guías de Despacho (DTE 52) ───────────────────────────────────────────────

export const formularioEmitirGuia = async (req, res) => {
  try {
    const { producto } = await obtenerProducto.ejecutar(req.params.id);
    const clientes = await clienteRepo.listar();
    const plugin = await PluginRegistry.getPlugin(configRepo);

    res.render('inventario/emitir-guia', {
      title: 'Emitir Guía de Despacho',
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: producto.nombre, href: `/inventario/${producto.id}` },
        { label: 'Emitir Guía', href: '#' }
      ],
      extraCss: EXTRA_CSS,
      producto,
      clientes,
      pluginNombre: plugin?.getNombre() ?? null,
      errores: [],
    });
  } catch (err) {
    res.redirect(`/inventario/${req.params.id}?error=${encodeURIComponent(err.message)}`);
  }
};

export const emitirGuia = async (req, res) => {
  const { id } = req.params;
  const { clienteId, cantidad, motivo } = req.body;

  try {
    const plugin = await PluginRegistry.getPlugin(configRepo);
    if (!plugin) throw new Error('No hay plugin de facturación activo.');

    const { producto } = await obtenerProducto.ejecutar(id);
    const cliente = await clienteRepo.buscarPorId(clienteId);
    if (!cliente) throw new Error('Cliente no encontrado.');

    // Construir DTO para el plugin (Guía de Despacho)
    const guiaData = {
      tipoDte: 52,
      rutReceptor: cliente.rut,
      dvReceptor: cliente.dv,
      clienteNombre: cliente.nombre,
      clienteDireccion: cliente.direccion,
      clienteComuna: cliente.comuna,
      clienteCiudad: cliente.ciudad,
      clienteGiro: cliente.giro,
      fechaEmision: new Date().toISOString().slice(0, 10),
      items: [{
        descripcion: `${producto.nombre} - ${motivo || 'Despacho'}`,
        cantidad: Number(cantidad),
        precioUnitario: producto.precioVenta,
        sku: producto.codigo
      }],
      // Métodos requeridos por el plugin para cálculos
      calcularSubtotal: () => Number(cantidad) * producto.precioVenta,
      calcularIva: () => Math.round(Number(cantidad) * producto.precioVenta * 0.19)
    };

    const resultado = await plugin.emitirGuiaDespacho(guiaData);

    if (resultado.success) {
      // Registrar el movimiento de salida automáticamente tras emitir la guía
      await registrarMovimiento.ejecutar({
        productoId: id,
        tipo: 'salida',
        cantidad: Number(cantidad),
        motivo: `Guía de Despacho Folio ${resultado.folio}: ${motivo}`,
        referencia: `DTE 52 - Folio ${resultado.folio}`,
      });

      res.redirect(`/inventario/${id}?ok=Guía+emitida+con+folio+${resultado.folio}`);
    } else {
      throw new Error(resultado.error);
    }
  } catch (err) {
    console.error('[emitirGuia]', err.message);
    res.redirect(`/inventario/${id}?error=${encodeURIComponent(err.message)}`);
  }
};
