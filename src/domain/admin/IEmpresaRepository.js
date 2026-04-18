/**
 * Contrato (puerto) que debe implementar cualquier repositorio de Empresa.
 * La capa de dominio no depende de Sequelize ni de ninguna DB concreta.
 */
export class IEmpresaRepository {
  /** @returns {Promise<import('./Empresa.js').Empresa|null>} */
  async obtener() { throw new Error('No implementado'); }

  /**
   * @param {Partial<import('./Empresa.js').Empresa>} datos
   * @returns {Promise<import('./Empresa.js').Empresa>}
   */
  async actualizar(datos) { throw new Error('No implementado'); }
}
