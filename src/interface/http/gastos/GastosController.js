import multer from 'multer';
import { SequelizeGastoRepository } from '../../../infrastructure/repositories/SequelizeGastoRepository.js';
import { SequelizeProveedorRepository } from '../../../infrastructure/repositories/SequelizeProveedorRepository.js';
import { SequelizeProyectoRepository } from '../../../infrastructure/repositories/SequelizeProyectoRepository.js';
import { SequelizeCuentaRepository } from '../../../infrastructure/repositories/SequelizeCuentaRepository.js';
import { SequelizeEmpresaRepository } from '../../../infrastructure/repositories/SequelizeEmpresaRepository.js';
import { ListarGastos } from '../../../application/gastos/ListarGastos.js';
import { CrearGasto } from '../../../application/gastos/CrearGasto.js';
import { ImportarComprasCSV } from '../../../application/gastos/ImportarComprasCSV.js';
import { ListarProyectos } from '../../../application/proyectos/ListarProyectos.js';
import { ListarCuentas } from '../../../application/contabilidad/ListarCuentas.js';

const gastoRepo = new SequelizeGastoRepository();
const proveedorRepo = new SequelizeProveedorRepository();
const proyectoRepo = new SequelizeProyectoRepository();
const cuentaRepo = new SequelizeCuentaRepository();

const listarGastos = new ListarGastos(gastoRepo);
const crearGasto = new CrearGasto(gastoRepo, proyectoRepo);
const importarCsv = new ImportarComprasCSV(gastoRepo);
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
  const { periodo, rutProveedor, categoria, tipoDte, origen } = req.query;
  const gastos = await listarGastos.ejecutar({ periodo, rutProveedor, categoria, tipoDte: tipoDte ? Number(tipoDte) : undefined, origen });

  const totales = gastos.reduce(
    (acc, g) => {
      acc.neto += g.montoNeto;
      acc.iva += g.montoIva;
      acc.total += g.montoTotal;
      return acc;
    },
    { neto: 0, iva: 0, total: 0 },
  );

  res.render('gastos/lista', {
    title: 'Gastos',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Listado', href: '/gastos' }],
    extraCss: EXTRA_CSS,
    gastos,
    totales,
    filtros: { periodo, rutProveedor, categoria, tipoDte, origen },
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
