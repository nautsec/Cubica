/**
 * Contrato (Port) para el repositorio de historial laboral.
 * La infraestructura debe implementar esta interfaz.
 */
export class IHistorialLaboralRepository {
  /** 
   * @param {import('./HistorialLaboral.js').HistorialLaboral} historial 
   * @returns {Promise<any>} 
   */
  async guardar(historial) { throw new Error('Not implemented'); }
}
