/**
 * Contrato (puerto) para el repositorio de Proyectos.
 * La capa de dominio no depende de Sequelize ni de ninguna DB concreta.
 */
export class IProyectoRepository {
  /** @param {import('./Proyecto.js').Proyecto} proyecto @returns {Promise<import('./Proyecto.js').Proyecto>} */
  async guardar(proyecto) { throw new Error('No implementado'); }

  /** @param {string|number} id @returns {Promise<import('./Proyecto.js').Proyecto|null>} */
  async buscarPorId(id) { throw new Error('No implementado'); }

  /** @param {object} [filtros] @returns {Promise<import('./Proyecto.js').Proyecto[]>} */
  async listar(filtros) { throw new Error('No implementado'); }

  /** @param {string|number} id @returns {Promise<void>} */
  async eliminar(id) { throw new Error('No implementado'); }

  /** @returns {Promise<number>} Cantidad total de registros (para generar siguiente código) */
  async contarTotal() { throw new Error('No implementado'); }

  /** @param {string|number} clienteId @returns {Promise<number>} */
  async contarPorClienteId(clienteId) { throw new Error('No implementado'); }
}
