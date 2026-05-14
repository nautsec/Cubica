import { eventBus } from '../../infrastructure/events/EventBus.js';

export class ConciliarMovimiento {
  /** @param {import('../../domain/banco/IMovimientoBancarioRepository.js').IMovimientoBancarioRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * Vincula un movimiento bancario con una factura o gasto y lo marca como conciliado.
   * @param {number} id
   * @param {{ facturaId?: number|null, gastoId?: number|null, notas?: string }} datos
   */
  async ejecutar(id, datos) {
    const mov = await this.repo.obtenerPorId(id);
    if (!mov) throw new Error('Movimiento no encontrado.');

    // Solo puede vincularse a uno u otro
    if (datos.facturaId && datos.gastoId) {
      throw new Error('Un movimiento solo puede vincularse a una factura o a un gasto, no a ambos.');
    }

    await this.repo.conciliar(id, {
      facturaId: datos.facturaId ?? null,
      gastoId: datos.gastoId ?? null,
      notas: datos.notas ?? null,
    });

    // Publicar evento para que Facturación o Gastos marquen los documentos como pagados
    await eventBus.publish('MOVIMIENTO_BANCARIO_CONCILIADO', {
      movimientoId: id,
      ...datos
    });
  }
}
