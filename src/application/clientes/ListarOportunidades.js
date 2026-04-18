export class ListarOportunidades {
  /** @param {import('../../domain/clientes/IOportunidadRepository.js').IOportunidadRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /** @param {{ clienteId?: number, etapa?: string }} [filtros] */
  async ejecutar(filtros = {}) {
    return this.repo.listar(filtros);
  }
}
