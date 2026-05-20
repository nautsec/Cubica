/**
 * Contrato (Port) para el repositorio de historial laboral.
 * La infraestructura debe implementar esta interfaz.
 */
export class IHistorialLaboralRepository {
  /** 
   * @param {object} entrada 
   * @param {number} entrada.empleadoId
   * @param {string} entrada.campoModificado
   * @param {string} entrada.valorAntiguo
   * @param {string} entrada.valorNuevo
   * @param {Date} entrada.fechaCambio
   * @param {string} [entrada.motivo]
   * @param {number} [entrada.modificadoPor]
   * @returns {Promise<any>} 
   */
  async guardar(entrada) { throw new Error('Not implemented'); }
}
