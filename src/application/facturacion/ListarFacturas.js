export class ListarFacturas {
  /** @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /** @param {{ estado?: string, clienteId?: number }} [filtros] */
  async ejecutar(filtros = {}) {
    return this.repo.listar(filtros);
  }
}
