/**
 * Caso de uso: anular una boleta electrónica.
 *
 * Reglas de negocio SII Chile:
 *   - Solo se puede anular una boleta que NO esté ya anulada.
 *   - La anulación genera una Nota de Crédito electrónica en el SII.
 *     (La emisión del DTE de anulación ante el SII queda fuera del alcance
 *     de este caso de uso; se registra el cambio de estado localmente.)
 */
export class AnularBoleta {
  /** @param {import('../../domain/boletas/IBoletaRepository.js').IBoletaRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {string|number} boletaId
   * @returns {Promise<import('../../domain/boletas/Boleta.js').Boleta>}
   * @throws {Error} Si la boleta no existe o ya está anulada
   */
  async ejecutar(boletaId) {
    const boleta = await this.repo.buscarPorId(boletaId);
    if (!boleta) throw new Error(`Boleta con ID ${boletaId} no encontrada.`);

    boleta.anular(); // lanza Error si ya está anulada
    const actualizada = await this.repo.actualizarEstado(boleta.id, { estado: 'anulado' });
    
    // Notificar integración contable (Reversión)
    const { eventBus } = await import('../../infrastructure/events/EventBus.js');
    // Usamos el mismo evento que Facturas para simplificar el suscriptor
    await eventBus.publish('FACTURA_ANULADA', boleta);

    return actualizada;
  }
}
