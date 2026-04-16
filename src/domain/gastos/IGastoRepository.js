/**
 * Contrato (puerto) del repositorio de Gastos.
 * La capa de aplicación solo conoce esta interfaz; nunca importa Sequelize.
 */
export class IGastoRepository {
  /** @param {import('./Gasto.js').Gasto} gasto @returns {Promise<import('./Gasto.js').Gasto>} */
  async guardar(gasto) { throw new Error('Not implemented'); }

  /** @param {string|number} id @returns {Promise<import('./Gasto.js').Gasto|null>} */
  async buscarPorId(id) { throw new Error('Not implemented'); }

  /**
   * @param {{ periodo?: string, rutProveedor?: string, categoria?: string,
   *           proyectoId?: number, tipoDte?: number }} filtros
   * @returns {Promise<import('./Gasto.js').Gasto[]>}
   */
  async listar(filtros) { throw new Error('Not implemented'); }

  /** @param {string|number} id @returns {Promise<void>} */
  async eliminar(id) { throw new Error('Not implemented'); }

  /**
   * Importa múltiples gastos ignorando duplicados (upsert por rutProveedor+tipoDte+folio).
   * @param {import('./Gasto.js').Gasto[]} gastos
   * @returns {Promise<{ insertados: number, duplicados: number }>}
   */
  async importarLote(gastos) { throw new Error('Not implemented'); }
}
