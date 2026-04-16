export class ListarCuentas {
  /** @param {import('../../domain/contabilidad/ICuentaRepository.js').ICuentaRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {{ soloDetalle?: boolean, tipo?: string }} [filtros]
   * @returns {Promise<import('../../domain/contabilidad/CuentaContable.js').CuentaContable[]>}
   */
  async ejecutar(filtros = {}) {
    return this.repo.listar(filtros);
  }
}
