/**
 * Contrato (puerto) para el repositorio de AsientoContable.
 * La capa de dominio no depende de Sequelize ni de ninguna DB concreta.
 */
export class IAsientoRepository {
  /** @param {import('./AsientoContable.js').AsientoContable} asiento @returns {Promise<import('./AsientoContable.js').AsientoContable>} */
  async guardar(asiento) { throw new Error('No implementado'); }

  /** @param {number} id @returns {Promise<import('./AsientoContable.js').AsientoContable|null>} */
  async buscarPorId(id) { throw new Error('No implementado'); }

  /** @param {object} [filtros] @returns {Promise<import('./AsientoContable.js').AsientoContable[]>} */
  async listar(filtros) { throw new Error('No implementado'); }

  /**
   * Devuelve todos los movimientos de una cuenta en asientos confirmados,
   * ordenados por fecha ascendente.
   * @param {number} cuentaId
   * @returns {Promise<Array<{asientoId:number, fecha:string, concepto:string, debe:number, haber:number}>>}
   */
  async obtenerMovimientosPorCuenta(cuentaId) { throw new Error('No implementado'); }

  /**
   * Devuelve suma de debe y haber por cuenta (solo asientos confirmados).
   * @param {object} [filtros] - p.ej. { anio: 2023, periodo: '2023-12' }
   * @returns {Promise<Array<{cuentaId:number, sumaDebe:number, sumaHaber:number}>>}
   */
  async obtenerSaldosPorCuenta(filtros) { throw new Error('No implementado'); }

  /** @returns {Promise<number>} Cantidad total de registros (para generar siguiente código) */
  async contarTotal() { throw new Error('No implementado'); }
}
