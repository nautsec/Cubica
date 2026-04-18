export class ListarOrdenesCompra {
  /** @param {import('../../domain/gastos/IOrdenCompraRepository.js').IOrdenCompraRepository} ordenRepo */
  constructor(ordenRepo) {
    this.ordenRepo = ordenRepo;
  }

  async ejecutar(filtros = {}) {
    return this.ordenRepo.listar(filtros);
  }
}
