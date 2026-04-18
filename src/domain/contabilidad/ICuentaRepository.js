/**
 * Contrato (puerto) para el repositorio de CuentaContable.
 * La capa de dominio no depende de Sequelize ni de ninguna DB concreta.
 */
export class ICuentaRepository {
  /** @param {import('./CuentaContable.js').CuentaContable} cuenta @returns {Promise<import('./CuentaContable.js').CuentaContable>} */
  async guardar(cuenta) { throw new Error('No implementado'); }

  /** @param {number} id @returns {Promise<import('./CuentaContable.js').CuentaContable|null>} */
  async buscarPorId(id) { throw new Error('No implementado'); }

  /** @param {string} codigo @returns {Promise<import('./CuentaContable.js').CuentaContable|null>} */
  async buscarPorCodigo(codigo) { throw new Error('No implementado'); }

  /** @param {object} [filtros] @returns {Promise<import('./CuentaContable.js').CuentaContable[]>} */
  async listar(filtros) { throw new Error('No implementado'); }

  /** @param {import('./CuentaContable.js').CuentaContable[]} cuentas @returns {Promise<void>} */
  async guardarVarias(cuentas) { throw new Error('No implementado'); }

  /**
   * Retorna las cuentas hijas directas de un código padre.
   * @param {string} codigoPadre
   * @returns {Promise<import('./CuentaContable.js').CuentaContable[]>}
   */
  async listarPorPadre(codigoPadre) { throw new Error('No implementado'); }
}
