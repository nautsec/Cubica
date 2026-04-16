/**
 * ImportarComprasCSV — Importa compras desde el CSV exportado por el SII.
 *
 * El SII permite exportar el libro de compras desde:
 *   https://www4.sii.cl/consdtecivinternetui/
 *
 * Formato del CSV del SII (columnas):
 *   RUT_PROVEEDOR, RAZON_SOCIAL, TIPO_DOC, FOLIO, FECHA_DOCTO,
 *   MONTO_NETO, IVA_RECUPERABLE, MONTO_EXENTO, MONTO_TOTAL, ESTADO
 *
 * El CSV usa ';' como separador y encabezado en fila 1.
 */
import { Gasto } from '../../domain/gastos/Gasto.js';

/** Parsea el CSV del SII y retorna instancias de Gasto */
const parsearCsvSii = (contenido, periodo) => {
  const lineas = contenido
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lineas.length < 2) throw new Error('El archivo CSV está vacío o no tiene datos.');

  // Saltar encabezado (fila 0)
  const gastos = [];
  for (let i = 1; i < lineas.length; i++) {
    const cols = lineas[i].split(';').map((c) => c.replace(/"/g, '').trim());
    if (cols.length < 9) continue;

    const [
      rutProveedor, nombreProveedor, tipoDteStr, folioStr,
      fechaEmision, montoNetoStr, montoIvaStr, montoExentoStr, montoTotalStr, estadoRcv,
    ] = cols;

    const montoNeto = Number((montoNetoStr ?? '0').replace(/\./g, '').replace(',', '.'));
    const montoIva = Number((montoIvaStr ?? '0').replace(/\./g, '').replace(',', '.'));
    const montoExento = Number((montoExentoStr ?? '0').replace(/\./g, '').replace(',', '.'));
    const montoTotal = Number((montoTotalStr ?? '0').replace(/\./g, '').replace(',', '.'));

    gastos.push(new Gasto({
      rutProveedor: rutProveedor ?? '',
      nombreProveedor: nombreProveedor ?? '',
      tipoDte: Number(tipoDteStr ?? 33),
      folio: Number(folioStr ?? 0),
      fechaEmision: _parsearFechasSii(fechaEmision),
      montoNeto,
      montoIva,
      montoExento,
      montoTotal,
      estadoRcv: estadoRcv ?? 'REGISTRO',
      origen: 'csv',
      periodoRcv: periodo,
    }));
  }
  return gastos;
};

/**
 * Convierte fecha SII (DD/MM/AAAA o AAAA-MM-DD) a AAAA-MM-DD.
 * @param {string} fecha
 */
const _parsearFechasSii = (fecha) => {
  if (!fecha) return null;
  if (fecha.includes('/')) {
    const [d, m, a] = fecha.split('/');
    return `${a}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  return fecha;
};

export class ImportarComprasCSV {
  /** @param {import('../../domain/gastos/IGastoRepository.js').IGastoRepository} gastoRepo */
  constructor(gastoRepo) {
    this.gastoRepo = gastoRepo;
  }

  /**
   * @param {{ contenidoCsv: string, periodo: string }} params
   *   contenidoCsv: contenido del archivo como string UTF-8
   *   periodo: AAAAMM (ej. '202503')
   * @returns {Promise<{ insertados: number, duplicados: number, total: number }>}
   */
  async ejecutar({ contenidoCsv, periodo }) {
    const gastos = parsearCsvSii(contenidoCsv, periodo);
    if (gastos.length === 0) return { insertados: 0, duplicados: 0, total: 0 };

    const resultado = await this.gastoRepo.importarLote(gastos);
    return { ...resultado, total: gastos.length };
  }
}
