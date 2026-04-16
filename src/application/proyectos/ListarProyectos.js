export class ListarProyectos {
  /** @param {import('../../domain/proyectos/IProyectoRepository.js').IProyectoRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /** @param {{ estado?: string, clienteId?: number }} [filtros] */
  async ejecutar(filtros = {}) {
    return this.repo.listar(filtros);
  }
}
