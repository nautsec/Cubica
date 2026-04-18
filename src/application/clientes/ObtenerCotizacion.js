export class ObtenerCotizacion {
  /** @param {import('../../domain/clientes/ICotizacionRepository.js').ICotizacionRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /** @param {string|number} id */
  async ejecutar(id) {
    return this.repo.buscarPorId(id);
  }
}
