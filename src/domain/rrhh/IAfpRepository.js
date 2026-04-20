/**
 * Contrato (Port) para el repositorio de AFP.
 * La infraestructura debe implementar esta interfaz.
 */
export class IAfpRepository {
  /** @param {import('./Afp.js').Afp} afp @returns {Promise<import('./Afp.js').Afp>} */
  async guardar(afp) { throw new Error('Not implemented'); }

  /** @param {string|number} id @returns {Promise<import('./Afp.js').Afp|null>} */
  async buscarPorId(id) { throw new Error('Not implemented'); }

  /** @param {string} codigo @returns {Promise<import('./Afp.js').Afp|null>} */
  async buscarPorCodigo(codigo) { throw new Error('Not implemented'); }

  /** 
   * Lista AFP con filtros opcionales.
   * @param {{ estado?: string }} filtros 
   * @returns {Promise<import('./Afp.js').Afp[]>} 
   */
  async listar(filtros) { throw new Error('Not implemented'); }

  /** @param {string|number} id */
  async eliminar(id) { throw new Error('Not implemented'); }
}
