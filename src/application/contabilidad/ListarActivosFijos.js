export class ListarActivosFijos {
  /**
   * @param {import('../../domain/contabilidad/IActivoFijoRepository.js').IActivoFijoRepository} activoRepo
   */
  constructor(activoRepo) {
    this.activoRepo = activoRepo;
  }

  /** @returns {Promise<import('../../domain/contabilidad/ActivoFijo.js').ActivoFijo[]>} */
  async ejecutar() {
    return this.activoRepo.listar();
  }
}
