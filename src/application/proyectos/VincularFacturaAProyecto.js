export class VincularFacturaAProyecto {
  /**
   * @param {import('../../domain/proyectos/IProyectoRepository.js').IProyectoRepository} proyectoRepo
   * @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} facturaRepo
   */
  constructor(proyectoRepo, facturaRepo) {
    this.proyectoRepo = proyectoRepo;
    this.facturaRepo = facturaRepo;
  }

  /**
   * Vincula una factura existente a un proyecto.
   * @param {string|number} proyectoId
   * @param {string|number} facturaId
   */
  async ejecutar(proyectoId, facturaId) {
    const proyecto = await this.proyectoRepo.buscarPorId(proyectoId);
    if (!proyecto) throw new Error(`Proyecto ${proyectoId} no encontrado.`);

    const factura = await this.facturaRepo.buscarPorId(facturaId);
    if (!factura) throw new Error(`Factura ${facturaId} no encontrada.`);

    proyecto.vincularFactura(Number(facturaId));
    return this.proyectoRepo.guardar(proyecto);
  }
}
