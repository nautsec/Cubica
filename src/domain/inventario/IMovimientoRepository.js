/**
 * Contrato del repositorio de movimientos de stock.
 */
export class IMovimientoRepository {
  async guardar(_movimiento) { throw new Error('Not implemented'); }
  async listarPorProducto(_productoId) { throw new Error('Not implemented'); }
  async listar(_filtros) { throw new Error('Not implemented'); }
}
