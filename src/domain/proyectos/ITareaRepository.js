/**
 * Contrato (puerto) para el repositorio de Tareas.
 */
export class ITareaRepository {
  /** @param {import('./Tarea.js').Tarea} tarea @returns {Promise<import('./Tarea.js').Tarea>} */
  async guardar(tarea) { throw new Error('No implementado'); }

  /** @param {string|number} id @returns {Promise<import('./Tarea.js').Tarea|null>} */
  async buscarPorId(id) { throw new Error('No implementado'); }

  /** @param {string|number} proyectoId @returns {Promise<import('./Tarea.js').Tarea[]>} */
  async listarPorProyecto(proyectoId) { throw new Error('No implementado'); }

  /** @param {string|number} id @returns {Promise<void>} */
  async eliminar(id) { throw new Error('No implementado'); }
}
