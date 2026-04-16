import { Empleado } from '../../domain/rrhh/Empleado.js';

export class CrearEmpleado {
  /** @param {import('../../domain/rrhh/IEmpleadoRepository.js').IEmpleadoRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {{ rut?:string, nombre:string, apellidoPaterno:string, apellidoMaterno?:string,
   *   email:string, telefono?:string, cargo:string, departamento:string,
   *   fechaIngreso:Date, tipoContrato:string, sueldoBase:number }} dto
   */
  async ejecutar(dto) {
    const empleado = new Empleado(dto);
    return this.repo.guardar(empleado);
  }
}
