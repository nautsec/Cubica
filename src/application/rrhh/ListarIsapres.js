export class ListarIsapres {
  /** @param {import('../../domain/rrhh/IIsapreRepository.js').IIsapreRepository} isapreRepo */
  constructor(isapreRepo) {
    this.isapreRepo = isapreRepo;
  }

  /**
   * @param {{ estado?: string }} filtros
   */
  async ejecutar(filtros = {}) {
    return this.isapreRepo.listar(filtros);
  }
}
