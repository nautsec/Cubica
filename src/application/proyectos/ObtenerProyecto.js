export class ObtenerProyecto {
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
    const proyecto = await this.proyectoRepo.buscarPorId(id);
    if (!proyecto) throw new Error(`Proyecto ${id} no encontrado.`);
    const tareas = await this.tareaRepo.listarPorProyecto(id);
    return { proyecto, tareas };
  }
}
