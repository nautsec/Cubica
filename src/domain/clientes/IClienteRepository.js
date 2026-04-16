/**
 * Contrato (puerto) que debe implementar cualquier repositorio de Clientes.
 * La capa de dominio no depende de Sequelize ni de ninguna DB concreta.
 */
export class IClienteRepository {
  /** @param {import('./Cliente.js').Cliente} cliente @returns {Promise<import('./Cliente.js').Cliente>} */
  async guardar(cliente) { throw new Error('No implementado'); }

  /** @param {string|number} id @returns {Promise<import('./Cliente.js').Cliente|null>} */
  async buscarPorId(id) { throw new Error('No implementado'); }

  /** @param {string} rut @returns {Promise<import('./Cliente.js').Cliente|null>} */
  async buscarPorRut(rut) { throw new Error('No implementado'); }

  /** @param {object} [filtros] @returns {Promise<import('./Cliente.js').Cliente[]>} */
  async listar(filtros) { throw new Error('No implementado'); }

  /** @param {string|number} id @returns {Promise<void>} */
  async eliminar(id) { throw new Error('No implementado'); }
}
