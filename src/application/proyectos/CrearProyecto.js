import { Proyecto } from '../../domain/proyectos/Proyecto.js';

export class CrearProyecto {
  /** @param {import('../../domain/proyectos/IProyectoRepository.js').IProyectoRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {{
   *   codigo: string, nombre: string, descripcion?: string,
   *   clienteId?: number, clienteNombre?: string,
   *   presupuesto?: number, fechaInicio?: string, fechaFin?: string,
   *   cuentaContableId?: number
   * }} dto
   */
  async ejecutar(dto) {
    const proyecto = new Proyecto({
      codigo: dto.codigo,
      nombre: dto.nombre,
      descripcion: dto.descripcion,
      clienteId: dto.clienteId,
      clienteNombre: dto.clienteNombre,
      presupuesto: dto.presupuesto,
      fechaInicio: dto.fechaInicio,
      fechaFin: dto.fechaFin,
      cuentaContableId: dto.cuentaContableId,
    });
    return this.repo.guardar(proyecto);
  }
}
