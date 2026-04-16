import { Tarea } from '../../domain/proyectos/Tarea.js';

export class CrearTarea {
  /**
   * @param {import('../../domain/proyectos/IProyectoRepository.js').IProyectoRepository} proyectoRepo
   * @param {import('../../domain/proyectos/ITareaRepository.js').ITareaRepository} tareaRepo
   */
  constructor(proyectoRepo, tareaRepo) {
    this.proyectoRepo = proyectoRepo;
    this.tareaRepo = tareaRepo;
  }

  /**
   * @param {string|number} proyectoId
   * @param {{
   *   titulo: string, descripcion?: string,
   *   responsable?: string, fechaVencimiento?: string,
   *   horasEstimadas?: number
   * }} dto
   */
  async ejecutar(proyectoId, dto) {
    const proyecto = await this.proyectoRepo.buscarPorId(proyectoId);
    if (!proyecto) throw new Error(`Proyecto ${proyectoId} no encontrado.`);

    const tarea = new Tarea({
      proyectoId: Number(proyectoId),
      titulo: dto.titulo,
      descripcion: dto.descripcion,
      responsable: dto.responsable,
      fechaVencimiento: dto.fechaVencimiento || null,
      horasEstimadas: dto.horasEstimadas,
    });

    return this.tareaRepo.guardar(tarea);
  }
}
