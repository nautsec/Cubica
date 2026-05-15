export class EliminarIntegracion {
  /** @param {import('../../domain/integraciones/IIntegracionRepository.js').IIntegracionRepository} integracionRepo */
  constructor(integracionRepo) {
    this.integracionRepo = integracionRepo;
  }

  /**
   * @param {number} id
   * @returns {Promise<void>}
   */
  async ejecutar(id) {
    if (!id) throw new Error('El ID de la integración es obligatorio.');
    
    const existe = await this.integracionRepo.buscarPorId(id);
    if (!existe) throw new Error('La integración no existe.');

    await this.integracionRepo.eliminar(id);
  }
}
