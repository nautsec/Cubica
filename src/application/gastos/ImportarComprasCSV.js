/**
 * ImportarComprasCSV — Importa compras desde el CSV exportado por el SII.
 *
 * El SII permite exportar el libro de compras desde:
 *   https://www4.sii.cl/consdtecivinternetui/
 *
 * Formato ACTUAL del SII (RCV_COMPRA con 27 columnas):
 *   Nro; Tipo Compra; RUT Proveedor; Razon Social; Folio;
 *   Fecha Docto; Fecha Recepcion; Fecha Acuse;
 *   Monto Exento; Monto Neto; Monto IVA Recuperable; Monto IVA No Recuperable;
 *   Codigo IVA No Rec.; Monto Total;
 *   Monto Neto Activo Fijo; IVA Activo Fijo; IVA uso Comun;
 *   Impto. Sin Derecho a Credito; IVA No Retenido;
 *   Tabacos Puros; Tabacos Cigarrillos; Tabacos Elaborados;
 *   NCE o NDE sobre Fact. de Compra; Codigo Otro Impuesto;
 *   Valor Otro Impuesto; Tasa Otro Impuesto
 *
 * El CSV usa ';' como separador, encabezado en fila 1, y dates en DD/MM/YYYY.
 */
import { Gasto } from '../../domain/gastos/Gasto.js';
import { eventBus } from '../../infrastructure/events/EventBus.js';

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

    // El CSV del SII siempre tiene 27 columnas (algunas pueden estar vacías)
    // Si tiene menos de 8 columnas, probablemente sea una línea vacía o corrupta
    if (cols.length < 8) continue;

    // Mapeo de índices (0-based):
    const nro = Number(cols[0] ?? 0);
    const tipoCompra = cols[1] ?? 'Del Giro'; // "Del Giro", "Importación", etc.
    const rutProveedor = cols[2] ?? '';
    const nombreProveedor = cols[3] ?? '';
    const folioStr = cols[4] ?? '0';
    const fechaDoctoStr = cols[5] ?? '';
    const fechaRecepcionStr = cols[6] ?? '';
    const fechaAcuseStr = cols[7] ?? '';
    const montoExentoStr = cols[8] ?? '0';
    const montoNetoStr = cols[9] ?? '0';
    const montoIvaRecuperableStr = cols[10] ?? '0';
    const montoIvaNoRecuperableStr = cols[11] ?? '0';
    const montoTotalStr = cols[13] ?? '0'; // Columna 13, no 12 (12 es código)

    // Parsear montos (formato SII: pueden usar . como separador de miles y , como decimal)
    const montoExento = _parsearMonto(montoExentoStr);
    const montoNeto = _parsearMonto(montoNetoStr);
    const montoIva = _parsearMonto(montoIvaRecuperableStr);
    const montoIvaNoRecuperable = _parsearMonto(montoIvaNoRecuperableStr);
    const montoTotal = _parsearMonto(montoTotalStr);

    gastos.push(new Gasto({
      rutProveedor: rutProveedor ?? '',
      nombreProveedor: nombreProveedor ?? '',
      tipoDte: 33, // Asumir factura electrónica por defecto (33)
      folio: Number(folioStr ?? 0),
      fechaEmision: _parsearFechaSii(fechaDoctoStr),
      montoNeto,
      montoIva,
      montoExento,
      montoTotal,
      estadoRcv: 'REGISTRO', // El SII siempre registra como REGISTRO
      origen: 'csv',
      periodoRcv: periodo,
      fechaRecepcion: _parsearFechaHoraSii(fechaRecepcionStr),
      fechaAcuse: _parsearFechaSii(fechaAcuseStr),
      tipoCompra,
      ivaNoRecuperable: montoIvaNoRecuperable,
    }));
  }
  return gastos;
};

/**
 * Parsea un monto del SII (puede estar vacío o tener formato ".xxx.xxx,xx")
 * @param {string} monto
 * @returns {number} Monto en CLP (sin decimales)
 */
const _parsearMonto = (monto) => {
  if (!monto || monto === '') return 0;
  // Reemplazar separador de miles (.) y coma decimal (,) por punto
  const montoLimpio = String(monto)
    .replace(/\./g, '') // Remover puntos (separadores de miles)
    .replace(',', '.'); // Coma decimal a punto
  return Math.round(Number(montoLimpio || 0));
};

/**
 * Convierte fecha SII (DD/MM/YYYY) a YYYY-MM-DD.
 * @param {string} fecha
 * @returns {string|null} Fecha en formato YYYY-MM-DD o null si está vacía
 */
const _parsearFechaSii = (fecha) => {
  if (!fecha || fecha === '') return null;
  if (fecha.includes('/')) {
    const [d, m, a] = fecha.split('/');
    return `${a}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  return fecha;
};

/**
 * Convierte fecha y hora SII (DD/MM/YYYY HH:MM:SS) a ISO 8601.
 * @param {string} fechaHora
 * @returns {string|null} Fecha y hora en ISO 8601 o null si está vacía
 */
const _parsearFechaHoraSii = (fechaHora) => {
  if (!fechaHora || fechaHora === '') return null;
  if (fechaHora.includes('/')) {
    // Formato: DD/MM/YYYY HH:MM:SS
    const partes = fechaHora.split(' ');
    const fechaParte = partes[0]; // DD/MM/YYYY
    const horaParte = partes[1] ?? '00:00:00'; // HH:MM:SS

    const [d, m, a] = fechaParte.split('/');
    const fecha = `${a}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
    return `${fecha}T${horaParte}`;
  }
  return fechaHora;
};

export class ImportarComprasCSV {
  /** @param {import('../../domain/gastos/IGastoRepository.js').IGastoRepository} gastoRepo */
  constructor(gastoRepo) {
    this.gastoRepo = gastoRepo;
  }

  /**
   * @param {{ contenidoCsv: string, periodo: string }} params
   *   contenidoCsv: contenido del archivo como string UTF-8
   *   periodo: AAAAMM (ej. '202604')
   * @returns {Promise<{ insertados: number, duplicados: number, total: number }>}
   */
  async ejecutar({ contenidoCsv, periodo }) {
    const gastos = parsearCsvSii(contenidoCsv, periodo);
    if (gastos.length === 0) return { insertados: 0, duplicados: 0, total: 0 };

    const resultado = await this.gastoRepo.importarLote(gastos);

    // Notificar integración contable para cada gasto nuevo
    for (const gasto of resultado.creados) {
      await eventBus.publish('GASTO_REGISTRADO', gasto);
    }

    return { 
      insertados: resultado.insertados, 
      duplicados: resultado.duplicados, 
      total: gastos.length 
    };
  }
}
