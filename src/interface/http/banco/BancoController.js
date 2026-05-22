import multer from 'multer';
import { SequelizeMovimientoBancarioRepository } from '../../../infrastructure/repositories/SequelizeMovimientoBancarioRepository.js';
import { SequelizeFacturaRepository } from '../../../infrastructure/repositories/SequelizeFacturaRepository.js';
import { SequelizeGastoRepository } from '../../../infrastructure/repositories/SequelizeGastoRepository.js';
import { ImportarCartolaBCI } from '../../../application/banco/ImportarCartolaBCI.js';
import { ListarMovimientosBancarios } from '../../../application/banco/ListarMovimientosBancarios.js';
import { ConciliarMovimiento } from '../../../application/banco/ConciliarMovimiento.js';
import { ListarFacturas } from '../../../application/facturacion/ListarFacturas.js';
import { ListarGastos } from '../../../application/gastos/ListarGastos.js';

import { ObtenerSugerenciasConciliacion } from '../../../application/banco/ObtenerSugerenciasConciliacion.js';

const repo = new SequelizeMovimientoBancarioRepository();
const facturaRepo = new SequelizeFacturaRepository();
const gastoRepo = new SequelizeGastoRepository();

const importarCartola = new ImportarCartolaBCI(repo);
const listarMovimientos = new ListarMovimientosBancarios(repo);
const conciliarMovimiento = new ConciliarMovimiento(repo);
const listarFacturas = new ListarFacturas(facturaRepo);
const listarGastos = new ListarGastos(gastoRepo);
const obtenerSugerencias = new ObtenerSugerenciasConciliacion(facturaRepo, gastoRepo);

const upload = multer({
// ... (mantenido)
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
  const { mes, anio, tipo, conciliado } = req.query;

  const mesActual = mes ? parseInt(mes) : new Date().getMonth() + 1;
  const anioActual = anio ? parseInt(anio) : new Date().getFullYear();

  const movimientosEntities = await listarMovimientos.ejecutar({ 
    mes: mesActual, 
    anio: anioActual, 
    tipo, 
    conciliado: conciliado === '' ? undefined : (conciliado === 'true') 
  });

  // Enriquecer movimientos con sugerencias inteligentes (Matching Pro)
  const movimientos = await Promise.all(movimientosEntities.map(async (m) => {
    const sug = await obtenerSugerencias.ejecutar(m);
    return {
      ...m,
      sugerencias: sug,
      tieneSugerencias: sug.facturas.length > 0 || sug.gastos.length > 0,
      mejorSugerencia: sug.facturas[0] || sug.gastos[0] || null,
    };
  }));

  const resumen = movimientos.reduce(
    (acc, m) => {
      acc.totalAbonos += m.abono;
      acc.totalCargos += m.cargo;
      acc.total++;
      if (m.conciliado) acc.conciliados++;
      else acc.pendientes++;
      return acc;
    },
    { totalAbonos: 0, totalCargos: 0, conciliados: 0, pendientes: 0, total: 0 },
  );

  res.render('banco/lista', {
    title: 'Banco — Movimientos',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Movimientos', href: '/banco' }],
    extraCss: EXTRA_CSS,
    movimientos,
    resumen,
    filtros: { 
      mes: mesActual,
      anio: anioActual,
      tipo: tipo ?? '', 
      conciliado: conciliado ?? '' 
    },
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
