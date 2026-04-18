export class ListarClientes {
  /** @param {import('../../domain/clientes/IClienteRepository.js').IClienteRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /** @param {{ estado?: string, tipo?: string, busqueda?: string }} [filtros] */
  async ejecutar(filtros = {}) {
    return this.repo.listar(filtros);
  }
}
