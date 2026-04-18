/**
 * IMovimientoBancarioRepository — Puerto de dominio
 *
 * Define el contrato que debe cumplir cualquier implementación de persistencia
 * para movimientos bancarios (PostgreSQL, en memoria para tests, etc.).
 */
export class IMovimientoBancarioRepository {
  /**
   * Guarda un lote de movimientos. Ignora duplicados (misma fecha + descripcion + monto).
   * @param {import('./MovimientoBancario.js').MovimientoBancario[]} movimientos
   * @returns {Promise<{ insertados: number, duplicados: number, total: number }>}
   */
  // eslint-disable-next-line no-unused-vars
  async importarLote(movimientos) { throw new Error('Not implemented'); }

  /**
   * @param {{ periodo?: string, tipo?: string, conciliado?: boolean }} filtros
   * @returns {Promise<import('./MovimientoBancario.js').MovimientoBancario[]>}
   */
  // eslint-disable-next-line no-unused-vars
  async listar(filtros) { throw new Error('Not implemented'); }

  /**
   * @param {number} id
   * @returns {Promise<import('./MovimientoBancario.js').MovimientoBancario|null>}
   */
  // eslint-disable-next-line no-unused-vars
  async obtenerPorId(id) { throw new Error('Not implemented'); }

  /**
   * Concilia un movimiento con una factura o gasto.
   * @param {number} id
   * @param {{ facturaId?: number|null, gastoId?: number|null, notas?: string }} datos
   * @returns {Promise<void>}
   */
  // eslint-disable-next-line no-unused-vars
  async conciliar(id, datos) { throw new Error('Not implemented'); }

  /**
   * Desconcilia un movimiento (limpia facturaId, gastoId y marca conciliado=false).
   * @param {number} id
   * @returns {Promise<void>}
   */
  // eslint-disable-next-line no-unused-vars
  async desconciliar(id) { throw new Error('Not implemented'); }
}
