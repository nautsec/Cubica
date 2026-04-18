/**
 * Contrato: IActivoFijoRepository
 * Define las operaciones de persistencia para ActivoFijo.
 * Las implementaciones concretas viven en infrastructure/.
 */
export class IActivoFijoRepository {
  /** @param {import('./ActivoFijo.js').ActivoFijo} activo @returns {Promise<import('./ActivoFijo.js').ActivoFijo>} */
  async guardar(activo) { throw new Error('Not implemented'); }

  /** @param {number} id @returns {Promise<import('./ActivoFijo.js').ActivoFijo|null>} */
  async buscarPorId(id) { throw new Error('Not implemented'); }

  /** @returns {Promise<import('./ActivoFijo.js').ActivoFijo[]>} */
  async listar() { throw new Error('Not implemented'); }

  /** @param {number} id */
  async eliminar(id) { throw new Error('Not implemented'); }

  /**
   * Registra la cuota de depreciación del mes.
   * @param {{ activoId: number, periodo: string, cuota: number, metodo: string }} dep
   */
  async guardarDepreciacion(dep) { throw new Error('Not implemented'); }

  /**
   * Lista las depreciaciones de un activo.
   * @param {number} activoId
   */
  async listarDepreciaciones(activoId) { throw new Error('Not implemented'); }

  /**
   * Verifica si ya existe una depreciación para el activo en el periodo.
   * @param {number} activoId @param {string} periodo
   * @returns {Promise<boolean>}
   */
  async existeDepreciacion(activoId, periodo) { throw new Error('Not implemented'); }
}
