/**
 * Caso de uso: Listar todas las integraciones registradas.
 */
export class ListarIntegraciones {
  /** @param {import('../../domain/integraciones/IIntegracionRepository.js').IIntegracionRepository} integracionRepo */
  constructor(integracionRepo) {
    this.integracionRepo = integracionRepo;
  }

  /** @returns {Promise<import('../../domain/integraciones/Integracion.js').Integracion[]>} */
  async ejecutar() {
    return this.integracionRepo.listar();
  }
}
