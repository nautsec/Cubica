/**
 * Contrato (Port) para el repositorio de Isapres.
 */
export class IIsapreRepository {
  /** @param {import('./Isapre.js').Isapre} isapre @returns {Promise<import('./Isapre.js').Isapre>} */
  async guardar(isapre) { throw new Error('Not implemented'); }

  /** @param {string|number} id @returns {Promise<import('./Isapre.js').Isapre|null>} */
  async buscarPorId(id) { throw new Error('Not implemented'); }

  /** @param {string} codigo @returns {Promise<import('./Isapre.js').Isapre|null>} */
  async buscarPorCodigo(codigo) { throw new Error('Not implemented'); }

  /** 
   * @param {{ estado?: string }} filtros 
   * @returns {Promise<import('./Isapre.js').Isapre[]>} 
   */
  async listar(filtros) { throw new Error('Not implemented'); }

  /** @param {string|number} id */
  async eliminar(id) { throw new Error('Not implemented'); }
}
