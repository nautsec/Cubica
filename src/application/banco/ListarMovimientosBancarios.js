export class ListarMovimientosBancarios {
  /** @param {import('../../domain/banco/IMovimientoBancarioRepository.js').IMovimientoBancarioRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {{ periodo?: string, tipo?: string, conciliado?: string }} filtros
   * @returns {Promise<import('../../domain/banco/MovimientoBancario.js').MovimientoBancario[]>}
   */
  async ejecutar(filtros = {}) {
    const conciliado =
      filtros.conciliado === 'true' ? true :
        filtros.conciliado === 'false' ? false :
          undefined;

    return this.repo.listar({
      periodo: filtros.periodo,
      tipo: filtros.tipo || undefined,
      conciliado,
    });
  }
}
