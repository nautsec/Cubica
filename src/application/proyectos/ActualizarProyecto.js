import { Proyecto } from '../../domain/proyectos/Proyecto.js';

export class ActualizarProyecto {
  /** @param {import('../../domain/proyectos/IProyectoRepository.js').IProyectoRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {string|number} id
   * @param {{
   *   nombre?: string, descripcion?: string,
   *   clienteId?: number, clienteNombre?: string,
   *   presupuesto?: number, fechaInicio?: string, fechaFin?: string,
   *   cuentaContableId?: number
   * }} dto
   */
  async ejecutar(id, dto) {
    const existente = await this.repo.buscarPorId(id);
    if (!existente) throw new Error(`Proyecto ${id} no encontrado.`);

    const actualizado = new Proyecto({
      ...existente,
      nombre: dto.nombre ?? existente.nombre,
      descripcion: dto.descripcion ?? existente.descripcion,
      clienteId: dto.clienteId ?? existente.clienteId,
      clienteNombre: dto.clienteNombre ?? existente.clienteNombre,
      presupuesto: dto.presupuesto !== undefined ? Number(dto.presupuesto) : existente.presupuesto,
      fechaInicio: dto.fechaInicio ?? existente.fechaInicio,
      fechaFin: dto.fechaFin ?? existente.fechaFin,
      cuentaContableId: dto.cuentaContableId ?? existente.cuentaContableId,
    });

    return this.repo.guardar(actualizado);
  }
}
