/**
 * Contrato del repositorio de productos.
 * La capa de dominio define la interfaz; la infraestructura la implementa.
 */
export class IProductoRepository {
  async guardar(_producto) { throw new Error('Not implemented'); }
  async buscarPorId(_id) { throw new Error('Not implemented'); }
  async buscarPorCodigo(_codigo) { throw new Error('Not implemented'); }
  async listar(_filtros) { throw new Error('Not implemented'); }
  async eliminar(_id) { throw new Error('Not implemented'); }

  /** @returns {Promise<number>} Cantidad total de registros (para generar siguiente código) */
  async contarTotal() { throw new Error('Not implemented'); }
}
