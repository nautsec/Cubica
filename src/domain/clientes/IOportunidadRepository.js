/**
 * IOportunidadRepository.js — Contrato (puerto) para el repositorio de Oportunidades
 * La capa de dominio no depende de Sequelize ni de ninguna DB concreta.
 */
export class IOportunidadRepository {
  /** @param {import('./Oportunidad.js').Oportunidad} oportunidad @returns {Promise<import('./Oportunidad.js').Oportunidad>} */
  async guardar(oportunidad) { throw new Error('No implementado'); }

  /** @param {string|number} id @returns {Promise<import('./Oportunidad.js').Oportunidad|null>} */
  async buscarPorId(id) { throw new Error('No implementado'); }

  /** @param {object} [filtros] @returns {Promise<import('./Oportunidad.js').Oportunidad[]>} */
  async listar(filtros) { throw new Error('No implementado'); }

  /** @param {string|number} id @returns {Promise<void>} */
  async eliminar(id) { throw new Error('No implementado'); }
}
