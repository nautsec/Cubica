export class CambiarEstadoProyecto {
  /**
   * @param {import('../../domain/proyectos/IProyectoRepository.js').IProyectoRepository} proyectoRepo
   */
  constructor(proyectoRepo) {
    this.proyectoRepo = proyectoRepo;
  }

  /**
   * Cambia el estado de un proyecto mediante una acción de dominio.
   * @param {string|number} id
   * @param {'activar'|'pausar'|'completar'|'cancelar'} accion
   * @returns {Promise<import('../../domain/proyectos/Proyecto.js').Proyecto>}
   */
  async ejecutar(id, accion) {
    const proyecto = await this.proyectoRepo.buscarPorId(id);
    if (!proyecto) throw new Error(`Proyecto ${id} no encontrado.`);

    const acciones = {
      activar: () => proyecto.activar(),
      pausar: () => proyecto.pausar(),
      completar: () => proyecto.completar(),
      cancelar: () => proyecto.cancelar(),
    };

    if (!acciones[accion]) {
      throw new Error(`Acción "${accion}" no válida.`);
    }

    acciones[accion]();
    return this.proyectoRepo.guardar(proyecto);
  }
}
