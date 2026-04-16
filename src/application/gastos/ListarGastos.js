export class ListarGastos {
  /** @param {import('../../domain/gastos/IGastoRepository.js').IGastoRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {{ periodo?: string, rutProveedor?: string, categoria?: string,
   *           proyectoId?: number, tipoDte?: number, origen?: string }} filtros
   */
  async ejecutar(filtros = {}) {
    return this.repo.listar(filtros);
  }
}
