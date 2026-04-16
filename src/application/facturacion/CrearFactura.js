import { Factura } from '../../domain/facturacion/Factura.js';

export class CrearFactura {
  /** @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {{ clienteId: number, clienteNombre: string,
   *           items: Array<{descripcion:string, cantidad:number, precioUnitario:number}>,
   *           fechaVencimiento: Date }} dto
   */
  async ejecutar(dto) {
    const factura = new Factura({
      clienteId: dto.clienteId,
      clienteNombre: dto.clienteNombre,
      items: dto.items,
      fechaVencimiento: dto.fechaVencimiento,
    });
    return this.repo.guardar(factura);
  }
}
