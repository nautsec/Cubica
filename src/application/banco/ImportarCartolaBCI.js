/**
 * ImportarCartolaBCI — Importa movimientos desde el CSV de cartola del BCI.
 *
 * Formato de exportación BCI (cartola cuenta corriente):
 *   Separador: punto y coma (;)
 *   Encabezado en la primera fila
 *   Columnas: Fecha;Descripcion;Cargo;Abono;Saldo
 *   o bien:   Numero Operacion;Fecha;Descripcion;Cargo;Abono;Saldo
 *
 *   - Fechas en DD/MM/AAAA
 *   - Montos en CLP con punto como separador de miles (ej. 1.234.567)
 *   - Campos vacíos cuando el movimiento no aplica (cargo vacío si es abono y viceversa)
 */
import { MovimientoBancario } from '../../domain/banco/MovimientoBancario.js';
import { AutoConciliarMovimientos } from './AutoConciliarMovimientos.js';

/** Convierte "1.234.567" → 1234567 */
const _parsearMonto = (str) => {
  if (!str || str.trim() === '' || str.trim() === '-') return 0;
  return Math.round(Number(str.replace(/\./g, '').replace(',', '.').trim())) || 0;
};

/** Convierte "DD/MM/AAAA" → "AAAA-MM-DD" */
const _parsearFecha = (str) => {
  if (!str) return null;
  const s = str.trim();
  if (s.includes('/')) {
    const [d, m, a] = s.split('/');
    return `${a}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  // Ya en formato ISO
  return s;
};

/**
 * Parsea el CSV de BCI y retorna instancias de MovimientoBancario.
 * @param {string} contenido
 * @param {string} periodo  AAAAMM
 * @returns {MovimientoBancario[]}
 */
const parsearCartolaBci = (contenido, periodo) => {
  const lineas = contenido
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lineas.length < 2) throw new Error('El archivo CSV está vacío o no tiene datos.');

  // Detectar si la primera columna es "Numero Operacion" o "Fecha"
  const encabezado = lineas[0].split(';').map((c) => c.replace(/"/g, '').trim().toLowerCase());
  const tieneNumOp = encabezado[0].includes('oper') || encabezado[0].includes('n°') || encabezado[0].includes('num');
  const offset = tieneNumOp ? 1 : 0; // desplazamiento de columnas

  const movimientos = [];

  for (let i = 1; i < lineas.length; i++) {
    const cols = lineas[i].split(';').map((c) => c.replace(/"/g, '').trim());

    // Necesitamos al menos fecha + descripcion + cargo + abono
    if (cols.length < offset + 4) continue;

    const fecha = _parsearFecha(cols[offset]);
    if (!fecha) continue;

    const descripcion = cols[offset + 1] || 'Sin descripción';
    const cargo = _parsearMonto(cols[offset + 2]);
    const abono = _parsearMonto(cols[offset + 3]);
    const saldo = cols[offset + 4] ? _parsearMonto(cols[offset + 4]) : 0;

    // Un movimiento debe tener cargo O abono (no ambos 0 a la vez)
    if (cargo === 0 && abono === 0) continue;

    const tipo = cargo > 0 ? 'cargo' : 'abono';

    movimientos.push(new MovimientoBancario({
      fecha,
      descripcion,
      cargo,
      abono,
      saldo,
      tipo,
      origen: 'csv_bci',
      periodo,
    }));
  }

  return movimientos;
};

export class ImportarCartolaBCI {
  /**
   * @param {import('../../domain/banco/IMovimientoBancarioRepository.js').IMovimientoBancarioRepository} repo
   * @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} [facturaRepo]
   * @param {import('../../domain/gastos/IGastoRepository.js').IGastoRepository} [gastoRepo]
   */
  constructor(repo, facturaRepo = null, gastoRepo = null) {
    this.repo = repo;
    this.facturaRepo = facturaRepo;
    this.gastoRepo = gastoRepo;
  }

  /**
   * @param {{ contenidoCsv: string, periodo: string }} params
   * @returns {Promise<{ insertados: number, duplicados: number, total: number }>}
   */
  async ejecutar({ contenidoCsv, periodo }) {
    const movimientos = parsearCartolaBci(contenidoCsv, periodo);
    if (movimientos.length === 0) return { insertados: 0, duplicados: 0, total: 0 };
    const resultado = await this.repo.importarLote(movimientos);

    // Conciliación Automática tras importación exitosa si los repositorios fueron inyectados
    if (this.facturaRepo && this.gastoRepo) {
      try {
        const autoConciliador = new AutoConciliarMovimientos(
          this.repo,
          this.facturaRepo,
          this.gastoRepo
        );
        await autoConciliador.ejecutar();
      } catch (err) {
        // Conciliation failure should not block the import response
      }
    }

    return { ...resultado, total: movimientos.length };
  }
}
