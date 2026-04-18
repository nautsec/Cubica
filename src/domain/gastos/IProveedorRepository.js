/**
 * Puerto de salida: IProveedorRepository
 * Contrato que deben cumplir todos los adaptadores de persistencia de Proveedor.
 */
export class IProveedorRepository {
  /** @returns {Promise<import('./Proveedor.js').Proveedor>} */
  async guardar(proveedor) { throw new Error('Not implemented'); }

  /** @returns {Promise<import('./Proveedor.js').Proveedor|null>} */
  async buscarPorId(id) { throw new Error('Not implemented'); }

  /** @returns {Promise<import('./Proveedor.js').Proveedor|null>} */
  async buscarPorRut(rut) { throw new Error('Not implemented'); }

  /** @returns {Promise<import('./Proveedor.js').Proveedor[]>} */
  async listar(filtros) { throw new Error('Not implemented'); }

  /** @returns {Promise<void>} */
  async eliminar(id) { throw new Error('Not implemented'); }

  /**
   * Encuentra un proveedor por RUT o lo crea si no existe.
   * Útil para la importación RCV.
   * @returns {Promise<{ proveedor: import('./Proveedor.js').Proveedor, creado: boolean }>}
   */
  async buscarOCrear(datos) { throw new Error('Not implemented'); }
}
