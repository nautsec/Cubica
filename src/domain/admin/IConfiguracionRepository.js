/**
 * Contrato (puerto) que debe implementar cualquier repositorio de Configuracion.
 * La capa de dominio no depende de Sequelize ni de ninguna DB concreta.
 */
export class IConfiguracionRepository {
  /** @returns {Promise<import('./Configuracion.js').Configuracion[]>} */
  async obtener() { throw new Error('No implementado'); }

  /**
   * @param {string} clave
   * @param {string} valor
   * @returns {Promise<import('./Configuracion.js').Configuracion>}
   */
  async actualizarClave(clave, valor) { throw new Error('No implementado'); }
}
