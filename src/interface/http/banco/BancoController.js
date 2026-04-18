import multer from 'multer';
import { SequelizeMovimientoBancarioRepository } from '../../../infrastructure/repositories/SequelizeMovimientoBancarioRepository.js';
import { SequelizeFacturaRepository } from '../../../infrastructure/repositories/SequelizeFacturaRepository.js';
import { SequelizeGastoRepository } from '../../../infrastructure/repositories/SequelizeGastoRepository.js';
import { ImportarCartolaBCI } from '../../../application/banco/ImportarCartolaBCI.js';
import { ListarMovimientosBancarios } from '../../../application/banco/ListarMovimientosBancarios.js';
import { ConciliarMovimiento } from '../../../application/banco/ConciliarMovimiento.js';
import { ListarFacturas } from '../../../application/facturacion/ListarFacturas.js';
import { ListarGastos } from '../../../application/gastos/ListarGastos.js';

const repo = new SequelizeMovimientoBancarioRepository();
const facturaRepo = new SequelizeFacturaRepository();
const gastoRepo = new SequelizeGastoRepository();

const importarCartola = new ImportarCartolaBCI(repo);
const listarMovimientos = new ListarMovimientosBancarios(repo);
const conciliarMovimiento = new ConciliarMovimiento(repo);
const listarFacturas = new ListarFacturas(facturaRepo);
const listarGastos = new ListarGastos(gastoRepo);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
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
  { label: 'Banco', href: '/banco' },
];
const EXTRA_CSS = ['/css/gastos.css'];

// ── Lista de movimientos ───────────────────────────────────────────────────────

export const lista = async (req, res) => {
  const { periodo, tipo, conciliado } = req.query;
  const movimientos = await listarMovimientos.ejecutar({ periodo, tipo, conciliado });

  const resumen = movimientos.reduce(
    (acc, m) => {
      acc.totalAbonos += m.abono;
      acc.totalCargos += m.cargo;
      if (m.conciliado) acc.conciliados++;
      else acc.pendientes++;
      return acc;
    },
    { totalAbonos: 0, totalCargos: 0, conciliados: 0, pendientes: 0 },
  );

  res.render('banco/lista', {
    title: 'Banco — Movimientos',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Movimientos', href: '/banco' }],
    extraCss: EXTRA_CSS,
    movimientos,
    resumen,
    filtros: { periodo: periodo ?? '', tipo: tipo ?? '', conciliado: conciliado ?? '' },
  });
};

// ── Importar cartola ───────────────────────────────────────────────────────────

export const formularioImportar = (_req, res) => {
  res.render('banco/importar', {
    title: 'Banco — Importar Cartola',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Importar Cartola', href: '/banco/importar' }],
    extraCss: EXTRA_CSS,
    resultado: null,
    error: null,
  });
};

export const importarAction = [
  upload.single('archivo'),
  async (req, res) => {
    const renderError = (error) =>
      res.render('banco/importar', {
        title: 'Banco — Importar Cartola',
        breadcrumb: [...BREADCRUMB_BASE, { label: 'Importar Cartola', href: '/banco/importar' }],
        extraCss: EXTRA_CSS,
        resultado: null,
        error,
      });

    if (!req.file) return renderError('Debe seleccionar un archivo CSV.');

    const { periodo } = req.body;
    if (!periodo || !/^\d{6}$/.test(periodo)) {
      return renderError('El período debe tener formato AAAAMM (ej. 202603).');
    }

    try {
      const contenidoCsv = req.file.buffer.toString('utf-8');
      const resultado = await importarCartola.ejecutar({ contenidoCsv, periodo });

      return res.render('banco/importar', {
        title: 'Banco — Importar Cartola',
        breadcrumb: [...BREADCRUMB_BASE, { label: 'Importar Cartola', href: '/banco/importar' }],
        extraCss: EXTRA_CSS,
        resultado,
        error: null,
      });
    } catch (err) {
      return renderError(err.message);
    }
  },
];

// ── Conciliar ──────────────────────────────────────────────────────────────────

export const formularioConciliar = async (req, res) => {
  const mov = await repo.obtenerPorId(req.params.id);
  if (!mov) return res.status(404).render('404', { title: 'No encontrado', breadcrumb: [] });

  const [facturas, gastos] = await Promise.all([
    listarFacturas.ejecutar({}),
    listarGastos.ejecutar({}),
  ]);

  res.render('banco/conciliar', {
    title: 'Banco — Conciliar Movimiento',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Conciliar', href: '#' }],
    extraCss: EXTRA_CSS,
    mov,
    facturas,
    gastos,
    error: null,
  });
};

export const conciliarAction = async (req, res) => {
  const id = Number(req.params.id);
  const { facturaId, gastoId, notas } = req.body;

  try {
    await conciliarMovimiento.ejecutar(id, {
      facturaId: facturaId ? Number(facturaId) : null,
      gastoId: gastoId ? Number(gastoId) : null,
      notas: notas || null,
    });
    res.redirect('/banco');
  } catch (err) {
    const mov = await repo.obtenerPorId(id);
    const [facturas, gastos] = await Promise.all([
      listarFacturas.ejecutar({}),
      listarGastos.ejecutar({}),
    ]);
    res.render('banco/conciliar', {
      title: 'Banco — Conciliar Movimiento',
      breadcrumb: [...BREADCRUMB_BASE, { label: 'Conciliar', href: '#' }],
      extraCss: EXTRA_CSS,
      mov,
      facturas,
      gastos,
      error: err.message,
    });
  }
};

export const desconciliarAction = async (req, res) => {
  await repo.desconciliar(Number(req.params.id));
  res.redirect('/banco');
};
