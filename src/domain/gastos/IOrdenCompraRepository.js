/**
 * Puerto de salida: IOrdenCompraRepository
 */
export class IOrdenCompraRepository {
  /** @returns {Promise<import('./OrdenCompra.js').OrdenCompra>} */
  async guardar(orden) { throw new Error('Not implemented'); }

  /** @returns {Promise<import('./OrdenCompra.js').OrdenCompra|null>} */
  async buscarPorId(id) { throw new Error('Not implemented'); }

  /** @returns {Promise<import('./OrdenCompra.js').OrdenCompra[]>} */
  async listar(filtros) { throw new Error('Not implemented'); }

  /** @returns {Promise<void>} */
  async eliminar(id) { throw new Error('Not implemented'); }

  /** @returns {Promise<number>} Siguiente número correlativo */
  async siguienteNumero() { throw new Error('Not implemented'); }
}
