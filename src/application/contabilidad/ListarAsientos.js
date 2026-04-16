export class ListarAsientos {
  /** @param {import('../../domain/contabilidad/IAsientoRepository.js').IAsientoRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {{ periodo?: string, estado?: string }} [filtros]
   * @returns {Promise<import('../../domain/contabilidad/AsientoContable.js').AsientoContable[]>}
   */
  async ejecutar(filtros = {}) {
    return this.repo.listar(filtros);
  }
}
