/**
 * Contrato (puerto) que debe implementar cualquier repositorio de PlantillaDocumento.
 * La capa de dominio no depende de Sequelize ni de ninguna DB concreta.
 */
export class IPlantillaRepository {
  /** @returns {Promise<import('./PlantillaDocumento.js').PlantillaDocumento[]>} */
  async listar() { throw new Error('No implementado'); }

  /**
   * @param {number} id
   * @returns {Promise<import('./PlantillaDocumento.js').PlantillaDocumento|null>}
   */
  async buscarPorId(id) { throw new Error('No implementado'); }

  /**
   * @param {import('./PlantillaDocumento.js').PlantillaDocumento} plantilla
   * @returns {Promise<import('./PlantillaDocumento.js').PlantillaDocumento>}
   */
  async guardar(plantilla) { throw new Error('No implementado'); }

  /**
   * @param {number} id
   * @param {Partial<import('./PlantillaDocumento.js').PlantillaDocumento>} datos
   * @returns {Promise<import('./PlantillaDocumento.js').PlantillaDocumento|null>}
   */
  async actualizar(id, datos) { throw new Error('No implementado'); }

  /**
   * Establece una plantilla como default para su tipo, desmarcando las demás.
   * Debe ejecutarse en una transacción.
   * @param {number} id
   * @param {string} tipo
   * @returns {Promise<void>}
   */
  async establecerDefault(id, tipo) { throw new Error('No implementado'); }
}
