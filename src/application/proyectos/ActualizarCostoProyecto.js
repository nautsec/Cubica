export class ActualizarCostoProyecto {
  /** @param {import('../../domain/proyectos/IProyectoRepository.js').IProyectoRepository} proyectoRepo */
  constructor(proyectoRepo) {
    this.proyectoRepo = proyectoRepo;
  }

  /**
   * Incrementa el costo real del proyecto.
   * @param {number|string} proyectoId 
   * @param {number} monto 
   */
  async ejecutar(proyectoId, monto) {
    if (!proyectoId) return;

    const proyecto = await this.proyectoRepo.buscarPorId(proyectoId);
    if (!proyecto) {
      console.warn(`[ActualizarCostoProyecto] Proyecto ${proyectoId} no encontrado.`);
      return;
    }

    proyecto.costoReal += Number(monto);
    await this.proyectoRepo.guardar(proyecto);
    console.log(`[ActualizarCostoProyecto] Costo real de Proyecto ${proyectoId} actualizado (+${monto})`);
  }
}
