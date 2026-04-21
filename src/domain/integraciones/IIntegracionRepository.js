/**
 * Interfaz (contrato) del repositorio de Integraciones.
 * La capa de dominio solo conoce esta interfaz; la implementación
 * concreta vive en infrastructure/repositories/.
 */
export class IIntegracionRepository {
  /** @returns {Promise<import('./Integracion.js').Integracion[]>} */
  async listar() { throw new Error('Not implemented'); }

  /** @param {number} id @returns {Promise<import('./Integracion.js').Integracion|null>} */
  async buscarPorId(id) { throw new Error('Not implemented'); }

  /** @param {import('./Integracion.js').Integracion} integracion @returns {Promise<import('./Integracion.js').Integracion>} */
  async guardar(integracion) { throw new Error('Not implemented'); }

  /** @param {number} id @returns {Promise<void>} */
  async eliminar(id) { throw new Error('Not implemented'); }
}
