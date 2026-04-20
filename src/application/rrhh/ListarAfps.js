export class ListarAfps {
  /** @param {import('../../domain/rrhh/IAfpRepository.js').IAfpRepository} afpRepo */
  constructor(afpRepo) {
    this.afpRepo = afpRepo;
  }

  /**
   * @param {{ estado?: string }} filtros
   */
  async ejecutar(filtros = {}) {
    return this.afpRepo.listar(filtros);
  }
}
