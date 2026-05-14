import { eventBus } from '../../infrastructure/events/EventBus.js';

/**
 * Caso de uso: CambiarEstadoFactura
 * Gestiona el ciclo de vida de una factura (pago, anulación).
 * 
 * Cumple con la arquitectura orientada a eventos:
 * Al pagar una factura, emite el evento 'FACTURA_PAGADA' para que otros
 * módulos (Contabilidad, Proyectos) reaccionen de forma desacoplada.
 */
export class CambiarEstadoFactura {
  /**
   * @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} facturaRepo
   */
  constructor(facturaRepo) {
    this.facturaRepo = facturaRepo;
  }

  /**
   * @param {{ facturaId: number|string, accion: 'pagar' | 'anular' }} dto
   */
  async ejecutar({ facturaId, accion }) {
    const factura = await this.facturaRepo.buscarPorId(facturaId);
    if (!factura) throw new Error(`Factura con ID ${facturaId} no encontrada.`);

    if (accion === 'pagar') {
      factura.marcarComoPagada();
    } else if (accion === 'anular') {
      factura.anular();
    } else {
      throw new Error(`Acción no válida: ${accion}. Use 'pagar' o 'anular'.`);
    }

    const actualizada = await this.facturaRepo.guardar(factura);

    if (accion === 'pagar') {
      // Emitir evento para automatización contable y otros módulos
      await eventBus.publish('FACTURA_PAGADA', actualizada);
    } else if (accion === 'anular') {
      // Emitir evento para reversiones contables
      await eventBus.publish('FACTURA_ANULADA', actualizada);
    }

    return actualizada;
  }
}
