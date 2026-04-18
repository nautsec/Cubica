export class ILiquidacionRepository {
  /** @returns {Promise<import('./Liquidacion.js').Liquidacion>} */
  async guardar(liquidacion) { throw new Error('Not implemented'); }

  /** @returns {Promise<import('./Liquidacion.js').Liquidacion|null>} */
  async buscarPorId(id) { throw new Error('Not implemented'); }

  /**
   * @param {{ empleadoId?: number, periodo?: string, estado?: string }} filtros
   * @returns {Promise<import('./Liquidacion.js').Liquidacion[]>}
   */
  async listar(filtros) { throw new Error('Not implemented'); }

  /**
   * Verifica si ya existe liquidación para empleado + período.
   * @returns {Promise<import('./Liquidacion.js').Liquidacion|null>}
   */
  async buscarPorEmpleadoYPeriodo(empleadoId, periodo) { throw new Error('Not implemented'); }

  /** @returns {Promise<void>} */
  async eliminar(id) { throw new Error('Not implemented'); }
}
