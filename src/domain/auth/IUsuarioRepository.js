export class IUsuarioRepository {
  /** @param {import('./Usuario.js').Usuario} usuario */
  async guardar(usuario) { throw new Error('No implementado'); }

  /** @param {number} id @returns {Promise<import('./Usuario.js').Usuario|null>} */
  async buscarPorId(id) { throw new Error('No implementado'); }

  /** @param {string} email @returns {Promise<import('./Usuario.js').Usuario|null>} */
  async buscarPorEmail(email) { throw new Error('No implementado'); }

  /** @returns {Promise<import('./Usuario.js').Usuario[]>} */
  async listar() { throw new Error('No implementado'); }
}
