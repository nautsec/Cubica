/**
 * Contrato (puerto) que debe implementar cualquier repositorio de Boletas.
 * La capa de dominio no depende de Sequelize ni de ninguna base de datos concreta.
 */
export class IBoletaRepository {
  /** @param {import('./Boleta.js').Boleta} boleta @returns {Promise<import('./Boleta.js').Boleta>} */
  async guardar(boleta) { throw new Error('No implementado'); }

  /** @param {string|number} id @returns {Promise<import('./Boleta.js').Boleta|null>} */
  async buscarPorId(id) { throw new Error('No implementado'); }

  /** @param {object} [filtros] @returns {Promise<import('./Boleta.js').Boleta[]>} */
  async listar(filtros) { throw new Error('No implementado'); }

  /**
   * Actualiza el estado de una boleta (solo 'anulado' es válido).
   * @param {string|number} id
   * @param {{ estado: string }} datos
   * @returns {Promise<import('./Boleta.js').Boleta>}
   */
  async actualizarEstado(id, datos) { throw new Error('No implementado'); }
}
