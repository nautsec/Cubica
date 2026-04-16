import { Empleado } from '../../domain/rrhh/Empleado.js';

export class ActualizarEmpleado {
  /** @param {import('../../domain/rrhh/IEmpleadoRepository.js').IEmpleadoRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  async ejecutar(id, cambios) {
    const actual = await this.repo.buscarPorId(id);
    if (!actual) throw new Error(`Empleado ${id} no encontrado.`);

    const actualizado = new Empleado({ ...actual, ...cambios, id: actual.id });
    return this.repo.guardar(actualizado);
  }
}
