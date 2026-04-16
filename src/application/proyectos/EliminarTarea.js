export class EliminarTarea {
  /** @param {import('../../domain/proyectos/ITareaRepository.js').ITareaRepository} tareaRepo */
  constructor(tareaRepo) {
    this.tareaRepo = tareaRepo;
  }

  /** @param {string|number} id */
  async ejecutar(id) {
    const existente = await this.tareaRepo.buscarPorId(id);
    if (!existente) throw new Error(`Tarea ${id} no encontrada.`);
    await this.tareaRepo.eliminar(id);
  }
}
