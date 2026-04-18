export class IAsistenciaRepository {
  /** @returns {Promise<import('./Asistencia.js').Asistencia>} */
  async guardar(asistencia) { throw new Error('Not implemented'); }

  /** @returns {Promise<import('./Asistencia.js').Asistencia|null>} */
  async buscarPorId(id) { throw new Error('Not implemented'); }

  /**
   * Lista registros de asistencia filtrados.
   * @param {{ empleadoId?: number, periodo?: string, tipo?: string }} filtros
   * @returns {Promise<import('./Asistencia.js').Asistencia[]>}
   */
  async listar(filtros) { throw new Error('Not implemented'); }

  /**
   * Lista asistencia de un empleado en un período (AAAAMM).
   * @returns {Promise<import('./Asistencia.js').Asistencia[]>}
   */
  async listarPorEmpleadoYPeriodo(empleadoId, periodo) { throw new Error('Not implemented'); }

  /** @returns {Promise<void>} */
  async eliminar(id) { throw new Error('Not implemented'); }
}
