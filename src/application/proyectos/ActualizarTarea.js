import { Tarea } from '../../domain/proyectos/Tarea.js';

export class ActualizarTarea {
  /** @param {import('../../domain/proyectos/ITareaRepository.js').ITareaRepository} tareaRepo */
  constructor(tareaRepo) {
    this.tareaRepo = tareaRepo;
  }

  /**
   * @param {string|number} id
   * @param {{
   *   titulo?: string, descripcion?: string, estado?: string,
   *   responsable?: string, fechaVencimiento?: string,
   *   horasEstimadas?: number, horasReales?: number
   * }} dto
   */
  async ejecutar(id, dto) {
    const existente = await this.tareaRepo.buscarPorId(id);
    if (!existente) throw new Error(`Tarea ${id} no encontrada.`);

    const actualizada = new Tarea({
      ...existente,
      titulo: dto.titulo ?? existente.titulo,
      descripcion: dto.descripcion ?? existente.descripcion,
      estado: dto.estado ?? existente.estado,
      responsable: dto.responsable ?? existente.responsable,
      fechaVencimiento: dto.fechaVencimiento ?? existente.fechaVencimiento,
      horasEstimadas: dto.horasEstimadas !== undefined ? Number(dto.horasEstimadas) : existente.horasEstimadas,
      horasReales: dto.horasReales !== undefined ? Number(dto.horasReales) : existente.horasReales,
    });

    return this.tareaRepo.guardar(actualizada);
  }
}
