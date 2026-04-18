export class ListarCotizaciones {
  /** @param {import('../../domain/clientes/ICotizacionRepository.js').ICotizacionRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /** @param {{ clienteId?: number, estado?: string }} [filtros] */
  async ejecutar(filtros = {}) {
    return this.repo.listar(filtros);
  }
}
