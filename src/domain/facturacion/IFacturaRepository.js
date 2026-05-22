/**
 * Contrato (puerto) que debe implementar cualquier repositorio de Facturas.
 * La capa de dominio no depende de Sequelize ni de ninguna DB concreta.
 */
export class IFacturaRepository {
  /** @param {import('./Factura.js').Factura} factura @returns {Promise<import('./Factura.js').Factura>} */
  async guardar(factura) { throw new Error('No implementado'); }

  /** @param {string|number} id @returns {Promise<import('./Factura.js').Factura|null>} */
  async buscarPorId(id) { throw new Error('No implementado'); }

  /** @param {object} [filtros] @returns {Promise<import('./Factura.js').Factura[]>} */
  async listar(filtros) { throw new Error('No implementado'); }

  /** @param {string|number} id @returns {Promise<void>} */
  async eliminar(id) { throw new Error('No implementado'); }

  /**
   * Actualiza campos editables de una factura existente.
   * @param {string|number} id
   * @param {Partial<import('./Factura.js').Factura>} datos
   * @returns {Promise<import('./Factura.js').Factura>}
   */
  async actualizar(id, datos) { throw new Error('No implementado'); }

  /** @returns {Promise<number>} Cantidad total de registros (para generar siguiente código) */
  async contarTotal() { throw new Error('No implementado'); }

  /** @param {string|number} clienteId @returns {Promise<number>} */
  async contarPorClienteId(clienteId) { throw new Error('No implementado'); }

  /**
   * Importa múltiples facturas ignorando duplicados (upsert por tipoDte+folioDte).
   * @param {import('./Factura.js').Factura[]} facturas
   * @returns {Promise<{ insertados: number, duplicados: number }>}
   */
  async importarLote(facturas) { throw new Error('No implementado'); }
}
