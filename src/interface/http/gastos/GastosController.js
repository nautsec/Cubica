import multer from 'multer';
import { SequelizeGastoRepository } from '../../../infrastructure/repositories/SequelizeGastoRepository.js';
import { SequelizeProveedorRepository } from '../../../infrastructure/repositories/SequelizeProveedorRepository.js';
import { SequelizeProyectoRepository } from '../../../infrastructure/repositories/SequelizeProyectoRepository.js';
import { SequelizeCuentaRepository } from '../../../infrastructure/repositories/SequelizeCuentaRepository.js';
import { SequelizeEmpresaRepository } from '../../../infrastructure/repositories/SequelizeEmpresaRepository.js';
import { ListarGastos } from '../../../application/gastos/ListarGastos.js';
import { CrearGasto } from '../../../application/gastos/CrearGasto.js';
import { ImportarComprasCSV } from '../../../application/gastos/ImportarComprasCSV.js';
import { SincronizarGastos } from '../../../application/gastos/SincronizarGastos.js';
import { AcuseRecibo } from '../../../application/gastos/AcuseRecibo.js';
import { ListarProyectos } from '../../../application/proyectos/ListarProyectos.js';
import { ListarCuentas } from '../../../application/contabilidad/ListarCuentas.js';
import { SequelizeConfiguracionRepository } from '../../../infrastructure/repositories/SequelizeConfiguracionRepository.js';
import PluginRegistry from '../../../infrastructure/plugins/PluginRegistry.js';
import { ExportService } from '../../../infrastructure/services/ExportService.js';

const gastoRepo = new SequelizeGastoRepository();
const proveedorRepo = new SequelizeProveedorRepository();
const proyectoRepo = new SequelizeProyectoRepository();
const cuentaRepo = new SequelizeCuentaRepository();
const configRepo = new SequelizeConfiguracionRepository();

const listarGastos = new ListarGastos(gastoRepo);
const crearGasto = new CrearGasto(gastoRepo, proyectoRepo);
const importarCsv = new ImportarComprasCSV(gastoRepo);
const sincronizarGastos = new SincronizarGastos(gastoRepo);
const acuseRecibo = new AcuseRecibo(gastoRepo);
const listarProyectos = new ListarProyectos(proyectoRepo);
const listarCuentas = new ListarCuentas(cuentaRepo);

// multer en memoria (sin escritura a disco)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Solo se aceptan archivos CSV.'));
    }
  },
});

const BREADCRUMB_BASE = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Gastos', href: '/gastos' },
];
const EXTRA_CSS = ['/css/gastos.css'];

// ── Lista ──────────────────────────────────────────────────────────────────────

export const lista = async (req, res) => {
  const { mes, anio, rutProveedor, categoria, tipoDte, origen } = req.query;
  
  const mesActual = mes ? parseInt(mes) : new Date().getMonth() + 1;
  const anioActual = anio ? parseInt(anio) : new Date().getFullYear();

  const gastos = await listarGastos.ejecutar({ 
    mes: mesActual, 
    anio: anioActual, 
    rutProveedor, 
    categoria, 
    tipoDte: tipoDte ? Number(tipoDte) : undefined, 
    origen 
  });

  const totales = gastos.reduce(
    (acc, g) => {
      acc.neto += g.montoNeto;
      acc.iva += g.montoIva;
      acc.total += g.montoTotal;
      return acc;
    },
    { neto: 0, iva: 0, total: 0 },
  );

  const resumen = {
    total: gastos.length,
    facturas: gastos.filter(g => g.tipoDte === 33).length,
    boletas: gastos.filter(g => g.tipoDte === 39).length,
    otros: gastos.filter(g => ![33, 39].includes(g.tipoDte)).length,
    totalNeto: totales.neto,
    totalIva: totales.iva,
    totalCompra: totales.total
  };

  const plugin = await PluginRegistry.getPlugin(configRepo);

  res.render('gastos/lista', {
    title: 'Gastos',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Listado', href: '/gastos' }],
    extraCss: EXTRA_CSS,
    gastos,
    totales,
    resumen,
    filtros: { 
      mes: mesActual, 
      anio: anioActual, 
      rutProveedor, 
      categoria, 
      tipoDte, 
      origen 
    },
    filtroTipoDte: tipoDte ?? '',
    pluginActivo: !!plugin,
    pluginNombre: plugin?.getNombre() ?? null,
    queryStr: new URLSearchParams(req.query).toString()
  });
};

// ── Formulario manual ──────────────────────────────────────────────────────────

export const formularioCrear = async (_req, res) => {
  const [proyectos, cuentas] = await Promise.all([
    listarProyectos.ejecutar({}),
    listarCuentas.ejecutar({ soloDetalle: true }),
  ]);
  res.render('gastos/crear', {
    title: 'Registrar Gasto',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Registrar Gasto', href: '/gastos/nuevo' }],
    extraCss: EXTRA_CSS,
    proyectos,
    cuentas,
    errores: [],
  });
};

export const crear = async (req, res) => {
  const {
    rutProveedor, nombreProveedor, tipoDte, folio,
    fechaEmision, montoNeto, montoIva, montoExento, montoTotal,
    categoria, descripcion, proyectoId, cuentaContableId,
  } = req.body;

  await crearGasto.ejecutar({
    rutProveedor,
    nombreProveedor,
    tipoDte: tipoDte ? Number(tipoDte) : 33,
    folio: Number(folio),
    fechaEmision,
    montoNeto: Number(montoNeto),
    montoIva: montoIva ? Number(montoIva) : undefined,
    montoExento: montoExento ? Number(montoExento) : 0,
    montoTotal: Number(montoTotal),
    categoria: categoria || null,
    descripcion: descripcion || null,
    proyectoId: proyectoId ? Number(proyectoId) : null,
    cuentaContableId: cuentaContableId ? Number(cuentaContableId) : null,
  });

  res.redirect('/gastos');
};

// ── Importación CSV ────────────────────────────────────────────────────────────

export const formularioImportar = (_req, res) => {
  res.render('gastos/importar', {
    title: 'Importar Compras',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Importar', href: '/gastos/importar' }],
    extraCss: EXTRA_CSS,
    resultado: null,
    error: null,
  });
};

export const importarCsvAction = [
  upload.single('archivo'),
  async (req, res) => {
    if (!req.file) {
      return res.render('gastos/importar', {
        title: 'Importar Compras',
        breadcrumb: [...BREADCRUMB_BASE, { label: 'Importar', href: '/gastos/importar' }],
        extraCss: EXTRA_CSS,
        resultado: null,
        error: 'Debe seleccionar un archivo CSV.',
      });
    }

    const { periodo } = req.body;
    if (!periodo || !/^\d{6}$/.test(periodo)) {
      return res.render('gastos/importar', {
        title: 'Importar Compras',
        breadcrumb: [...BREADCRUMB_BASE, { label: 'Importar', href: '/gastos/importar' }],
        extraCss: EXTRA_CSS,
        resultado: null,
        error: 'El período debe tener formato AAAAMM (ej. 202503).',
      });
    }

    try {
      const contenidoCsv = req.file.buffer.toString('utf-8');
      const resultado = await importarCsv.ejecutar({ contenidoCsv, periodo });

      return res.render('gastos/importar', {
        title: 'Importar Compras',
        breadcrumb: [...BREADCRUMB_BASE, { label: 'Importar', href: '/gastos/importar' }],
        extraCss: EXTRA_CSS,
        resultado,
        error: null,
      });
    } catch (err) {
      return res.render('gastos/importar', {
        title: 'Importar Compras',
        breadcrumb: [...BREADCRUMB_BASE, { label: 'Importar', href: '/gastos/importar' }],
        extraCss: EXTRA_CSS,
        resultado: null,
        error: err.message,
      });
    }
  },
];

// ── Eliminar ──────────────────────────────────────────────────────────────────

export const eliminar = async (req, res) => {
  await gastoRepo.eliminar(req.params.id);
  res.redirect('/gastos');
};

// ── Integración con Plugins ───────────────────────────────────────────────────

export const sincronizar = async (req, res) => {
  try {
    const plugin = await PluginRegistry.getPlugin(configRepo);
    if (!plugin) {
      return res.status(400).json({ success: false, error: 'No hay ningún plugin de facturación activo.' });
    }

    // Usar el periodo actual si no se especifica (formato YYYY-MM)
    const periodo = req.body.periodo || new Date().toISOString().slice(0, 7);
    const resultado = await sincronizarGastos.ejecutar({ periodo, plugin });

    res.json({ 
      success: true, 
      message: `Sincronización completada: ${resultado.insertados} nuevos, ${resultado.duplicados} ya existentes.`,
      data: resultado 
    });
  } catch (err) {
    console.error('[sincronizar gastos]', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

export const acuseReciboAction = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, description } = req.body;

    const plugin = await PluginRegistry.getPlugin(configRepo);
    if (!plugin) {
      return res.status(400).json({ success: false, error: 'No hay ningún plugin de facturación activo.' });
    }

    const resultado = await acuseRecibo.ejecutar({ 
      gastoId: Number(id), 
      status, 
      description, 
      plugin 
    });

    res.json({ 
      success: true, 
      message: status === 'ACD' ? 'Factura aceptada exitosamente.' : 'Factura reclamada/rechazada.' 
    });
  } catch (err) {
    console.error('[acuseReciboAction]', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

// ── Exportación ───────────────────────────────────────────────────────────────

export const exportarExcel = async (req, res) => {
  const { mes, anio, rutProveedor, categoria, tipoDte, origen } = req.query;
  const mesActual = mes ? parseInt(mes) : new Date().getMonth() + 1;
  const anioActual = anio ? parseInt(anio) : new Date().getFullYear();

  const gastos = await listarGastos.ejecutar({ 
    mes: mesActual, 
    anio: anioActual, 
    rutProveedor, 
    categoria, 
    tipoDte: tipoDte ? Number(tipoDte) : undefined, 
    origen 
  });

  const data = gastos.map(g => ({
    Fecha: g.fechaEmision,
    Tipo: g.tipoDte === 33 ? 'Factura' : g.tipoDte === 39 ? 'Boleta' : 'Otro',
    Folio: g.folio,
    Proveedor: g.nombreProveedor,
    RUT: g.rutProveedor,
    Neto: g.montoNeto,
    IVA: g.montoIva,
    Total: g.montoTotal,
    Categoría: g.categoria || '-',
    Proyecto: g.proyecto?.nombre || '-',
    Cuenta: g.cuentaContable?.nombre || '-'
  }));

  await ExportService.toExcel(res, data, 'gastos', `gastos_${mesActual}_${anioActual}`);
};

export const exportarPdf = async (req, res) => {
  const { mes, anio, rutProveedor, categoria, tipoDte, origen } = req.query;
  const mesActual = mes ? parseInt(mes) : new Date().getMonth() + 1;
  const anioActual = anio ? parseInt(anio) : new Date().getFullYear();

  const gastos = await listarGastos.ejecutar({ 
    mes: mesActual, 
    anio: anioActual, 
    rutProveedor, 
    categoria, 
    tipoDte: tipoDte ? Number(tipoDte) : undefined, 
    origen 
  });

  const totales = gastos.reduce(
    (acc, g) => {
      acc.neto += g.montoNeto;
      acc.iva += g.montoIva;
      acc.total += g.montoTotal;
      return acc;
    },
    { neto: 0, iva: 0, total: 0 },
  );

  const html = await new Promise((resolve, reject) => {
    res.render('gastos/lista', {
      title: 'Gastos',
      gastos,
      totales,
      filtros: { mes: mesActual, anio: anioActual },
      isPrint: true,
      layout: false // Evitar layout para el PDF
    }, (err, html) => {
      if (err) reject(err);
      else resolve(html);
    });
  });

  await ExportService.toPdf(res, html, `gastos_${mesActual}_${anioActual}`);
};
