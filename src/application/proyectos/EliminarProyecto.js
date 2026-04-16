export class EliminarProyecto {
  /**
   * @param {import('../../domain/proyectos/IProyectoRepository.js').IProyectoRepository} proyectoRepo
   * @param {import('../../domain/proyectos/ITareaRepository.js').ITareaRepository} tareaRepo
   */
  constructor(proyectoRepo, tareaRepo) {
    this.proyectoRepo = proyectoRepo;
    this.tareaRepo = tareaRepo;
  }

  /** @param {string|number} id */
  async ejecutar(id) {
    const existente = await this.proyectoRepo.buscarPorId(id);
    if (!existente) throw new Error(`Proyecto ${id} no encontrado.`);

    const tareas = await this.tareaRepo.listarPorProyecto(id);
    for (const tarea of tareas) {
      await this.tareaRepo.eliminar(tarea.id);
    }

    await this.proyectoRepo.eliminar(id);
  }
}
