export class ListarEmpleados {
  /** @param {import('../../domain/rrhh/IEmpleadoRepository.js').IEmpleadoRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /** @param {{ estado?:string, departamento?:string }} filtros */
  async ejecutar(filtros = {}) {
    return this.repo.listar(filtros);
  }
}
