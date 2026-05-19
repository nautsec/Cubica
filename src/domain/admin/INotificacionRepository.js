export class INotificacionRepository {
  /** @param {import('./Notificacion.js').Notificacion} notificacion */
  async guardar(notificacion) { throw new Error('No implementado'); }

  /** 
   * @param {number|null} usuarioId 
   * @param {number} limite 
   * @returns {Promise<import('./Notificacion.js').Notificacion[]>} 
   */
  async listarRecientes(usuarioId, limite = 5) { throw new Error('No implementado'); }

  /** @param {number} id @returns {Promise<import('./Notificacion.js').Notificacion|null>} */
  async obtenerPorId(id) { throw new Error('No implementado'); }

  /** @param {number} id */
  async marcarComoLeida(id) { throw new Error('No implementado'); }

  /** @param {number|null} usuarioId @returns {Promise<number>} */
  async contarNoLeidas(usuarioId) { throw new Error('No implementado'); }
}
