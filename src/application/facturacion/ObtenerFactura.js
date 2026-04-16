export class ObtenerFactura {
  /** @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /** @param {string|number} id */
  async ejecutar(id) {
    const factura = await this.repo.buscarPorId(id);
    if (!factura) throw new Error(`Factura con id ${id} no encontrada.`);
    return factura;
  }
}
