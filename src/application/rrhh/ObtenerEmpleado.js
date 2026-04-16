export class ObtenerEmpleado {
  /** @param {import('../../domain/rrhh/IEmpleadoRepository.js').IEmpleadoRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  async ejecutar(id) {
    return this.repo.buscarPorId(id);
  }
}
