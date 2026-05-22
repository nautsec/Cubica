import ejs from 'ejs';
import { SequelizeOrdenCompraRepository } from '../../../infrastructure/repositories/SequelizeOrdenCompraRepository.js';
import { SequelizeProveedorRepository } from '../../../infrastructure/repositories/SequelizeProveedorRepository.js';
import { SequelizeProyectoRepository } from '../../../infrastructure/repositories/SequelizeProyectoRepository.js';
import { ListarOrdenesCompra } from '../../../application/gastos/ListarOrdenesCompra.js';
import { CrearOrdenCompra } from '../../../application/gastos/CrearOrdenCompra.js';
import { ObtenerOrdenCompra } from '../../../application/gastos/ObtenerOrdenCompra.js';
import { CambiarEstadoOrdenCompra } from '../../../application/gastos/CambiarEstadoOrdenCompra.js';
import { ListarProveedores } from '../../../application/gastos/ListarProveedores.js';
import { ListarProyectos } from '../../../application/proyectos/ListarProyectos.js';
import { ListarProductos } from '../../../application/inventario/ListarProductos.js';
import { SequelizePlantillaRepository } from '../../../infrastructure/repositories/SequelizePlantillaRepository.js';
import { SequelizeEmpresaRepository } from '../../../infrastructure/repositories/SequelizeEmpresaRepository.js';
import { ObtenerEmpresa } from '../../../application/admin/ObtenerEmpresa.js';
import { GuardarDocumento } from '../../../application/documentos/GuardarDocumento.js';
import { SequelizeDocumentoRepository } from '../../../infrastructure/repositories/SequelizeDocumentoRepository.js';
import { SequelizeProductoRepository } from '../../../infrastructure/repositories/SequelizeProductoRepository.js';
import { PdfGenerator } from '../../../infrastructure/services/PdfGenerator.js';

const ordenRepo = new SequelizeOrdenCompraRepository();
const proveedorRepo = new SequelizeProveedorRepository();
const proyectoRepo = new SequelizeProyectoRepository();
const productoRepo = new SequelizeProductoRepository();

const listarOrdenes = new ListarOrdenesCompra(ordenRepo);
const crearOrden = new CrearOrdenCompra(ordenRepo, proveedorRepo);
const obtenerOrden = new ObtenerOrdenCompra(ordenRepo);
const cambiarEstado = new CambiarEstadoOrdenCompra(ordenRepo);
const listarProveedores = new ListarProveedores(proveedorRepo);
const listarProyectos = new ListarProyectos(proyectoRepo);
const listarProductos = new ListarProductos(productoRepo);
const plantillaRepo = new SequelizePlantillaRepository();
const obtenerEmpresa = new ObtenerEmpresa(new SequelizeEmpresaRepository());
const guardarDocumento = new GuardarDocumento(new SequelizeDocumentoRepository());

const BREADCRUMB_BASE = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Órdenes de Compra', href: '/ordenes-compra' },
];
const EXTRA_CSS = ['/css/gastos.css'];

// ── Lista ──────────────────────────────────────────────────────────────────────
export const lista = async (req, res) => {
  const { estado, proveedorId, proyectoId, mes, anio } = req.query;

  const mesActual = mes ? parseInt(mes) : new Date().getMonth() + 1;
  const anioActual = anio ? parseInt(anio) : new Date().getFullYear();

  const ordenes = await listarOrdenes.ejecutar({
    estado: estado || undefined,
    proveedorId: proveedorId ? Number(proveedorId) : undefined,
    proyectoId: proyectoId ? Number(proyectoId) : undefined,
    mes: mesActual,
    anio: anioActual
  });

  const resumen = {
    total: ordenes.length,
    enviadas: ordenes.filter(o => o.estado === 'enviada').length,
    recibidas: ordenes.filter(o => o.estado === 'recibida').length,
    totalMonto: ordenes.filter(o => o.estado !== 'anulada').reduce((sum, o) => sum + o.montoTotal, 0)
  };

  res.render('gastos/ordenes-compra/lista', {
    title: 'Órdenes de Compra',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Listado', href: '/ordenes-compra' }],
    extraCss: EXTRA_CSS,
    ordenes,
    resumen,
    filtros: { 
      estado: estado || '', 
      proveedorId, 
      proyectoId,
      mes: mesActual,
      anio: anioActual
    },
  });
};

// ── Formulario crear ───────────────────────────────────────────────────────────
export const formularioCrear = async (_req, res) => {
  const [proveedores, proyectos, productos] = await Promise.all([
    listarProveedores.ejecutar({ activo: true }),
    listarProyectos.ejecutar({}),
    listarProductos.ejecutar({ activo: true }),
  ]);
  res.render('gastos/ordenes-compra/crear', {
    title: 'Nueva Orden de Compra',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Nueva Orden', href: '/ordenes-compra/nuevo' }],
    extraCss: EXTRA_CSS,
    proveedores,
    proyectos,
    productos,
    errores: [],
  });
};

export const crear = async (req, res) => {
  const {
    proveedorId, fechaEmision, fechaEntregaEsperada,
    descripcion, proyectoId, notas,
  } = req.body;

  // Parsear líneas del formulario (arrays: descripcion[], cantidad[], precioUnitario[], productoId[])
  const descripciones = [].concat(req.body['lineas[descripcion]'] ?? []);
  const cantidades = [].concat(req.body['lineas[cantidad]'] ?? []);
  const precios = [].concat(req.body['lineas[precioUnitario]'] ?? []);
  const productoIds = [].concat(req.body['lineas[productoId]'] ?? []);

  const lineas = descripciones
    .map((desc, i) => ({
      descripcion: desc,
      cantidad: Number(cantidades[i] ?? 1),
      precioUnitario: Math.round(Number(precios[i] ?? 0)),
      productoId: productoIds[i] ? Number(productoIds[i]) : null,
    }))
    .filter((l) => l.descripcion && l.precioUnitario > 0);

  try {
    const orden = await crearOrden.ejecutar({
      proveedorId: Number(proveedorId),
      fechaEmision,
      fechaEntregaEsperada: fechaEntregaEsperada || null,
      descripcion: descripcion || null,
      proyectoId: proyectoId ? Number(proyectoId) : null,
      notas: notas || null,
      lineas,
    });
    res.redirect(`/ordenes-compra/${orden.id}`);
  } catch (err) {
    const [proveedores, proyectos, productos] = await Promise.all([
      listarProveedores.ejecutar({ activo: true }),
      listarProyectos.ejecutar({}),
      listarProductos.ejecutar({ activo: true }),
    ]);
    res.render('gastos/ordenes-compra/crear', {
      title: 'Nueva Orden de Compra',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Nueva Orden', href: '/ordenes-compra/nuevo' }],
      extraCss: EXTRA_CSS,
      proveedores,
      proyectos,
      productos,
      errores: [err.message],
    });
  }
};

// ── Detalle ────────────────────────────────────────────────────────────────────
export const detalle = async (req, res) => {
  const orden = await obtenerOrden.ejecutar(req.params.id);
  res.render('gastos/ordenes-compra/detalle', {
    title: `OC-${String(orden.numero).padStart(4, '0')}`,
    breadcrumb: [
      ...BREADCRUMB_BASE,
      { label: `OC-${String(orden.numero).padStart(4, '0')}`, href: `/ordenes-compra/${orden.id}` },
    ],
    extraCss: EXTRA_CSS,
    orden,
  });
};

// ── Cambiar estado ─────────────────────────────────────────────────────────────
export const cambiarEstadoAction = async (req, res) => {
  const { id } = req.params;
  const { nuevoEstado } = req.body;

  try {
    await cambiarEstado.ejecutar(Number(id), nuevoEstado);
    res.redirect(`/ordenes-compra/${id}`);
  } catch (err) {
    const orden = await obtenerOrden.ejecutar(Number(id));
    res.render('gastos/ordenes-compra/detalle', {
      title: `OC-${String(orden.numero).padStart(4, '0')}`,
      breadcrumb: [
        ...BREADCRUMB_BASE,
        { label: `OC-${String(orden.numero).padStart(4, '0')}`, href: `/ordenes-compra/${id}` },
      ],
      extraCss: EXTRA_CSS,
      orden,
      error: err.message,
    });
  }
};

// ── Imprimir OC con plantilla ─────────────────────────────────────────────────

export const imprimirOrden = async (req, res) => {
  try {
    const orden = await obtenerOrden.ejecutar(Number(req.params.id));
    if (!orden) {
      return res.status(404).send('<p style="font-family:sans-serif;color:red">Orden de compra no encontrada.</p>');
    }
    const empresa = await obtenerEmpresa.ejecutar();

    const plantillas = await plantillaRepo.listar();
    const plantilla = plantillas.find((p) => p.tipo === 'orden_compra' && p.esDefault && p.activa)
      ?? plantillas.find((p) => p.tipo === 'orden_compra' && p.activa);

    if (!plantilla) {
      return res.status(404).send(`
        <html><body style="font-family:sans-serif;padding:2rem">
          <h2>Sin plantilla configurada</h2>
          <p>No hay ninguna plantilla activa de tipo <strong>orden_compra</strong>.</p>
          <p>Ve a <a href="/admin/plantillas">Administración → Plantillas</a> para crear una.</p>
        </body></html>
      `);
    }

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
      orden: {
        numero: String(orden.numero).padStart(4, '0'),
        fechaEmision: new Date(orden.fechaEmision).toLocaleDateString('es-CL'),
        fechaEntregaEsperada: orden.fechaEntregaEsperada
          ? new Date(orden.fechaEntregaEsperada).toLocaleDateString('es-CL')
          : null,
        estado: orden.estado,
        descripcion: orden.descripcion ?? '',
        notas: orden.notas ?? '',
        proveedor: orden.proveedor
          ? { razonSocial: orden.proveedor.razonSocial, rut: orden.proveedor.rut ?? '' }
          : null,
      },
      lineas: orden.lineas.map((l) => ({
        descripcion: l.descripcion,
        cantidad: l.cantidad,
        precioUnitario: l.precioUnitario,
        montoNeto: l.montoNeto,
      })),
      montoNeto: orden.montoNeto,
      montoIva: orden.montoIva,
      montoTotal: orden.montoTotal,
    };

    const html = ejs.render(plantilla.contenidoEjs, datos, { escape: (s) => String(s ?? '') });
    // Persistir documento generado (fire-and-forget)
    guardarDocumento.ejecutar({
      tipo: 'orden_compra',
      referenciaId: orden.id,
      referenciaNombre: `OC-${String(orden.numero).padStart(4, '0')}`,
      contenidoHtml: html,
      generadoPor: req.session?.usuario?.id ?? null,
    }).catch((e) => console.error('[guardarDocumento orden_compra]', e.message));

    const pdfBuffer = await PdfGenerator.generate(html);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="OrdenCompra_${String(orden.numero).padStart(4, '0')}.pdf"`);
    res.send(pdfBuffer);
  } catch (err) {
    console.error('[imprimir orden compra]', err.message);
    res.status(500).send(
      `<pre style="font-family:monospace;color:red;padding:1rem">Error al generar la impresión:\n${err.message}</pre>`
    );
  }
};
