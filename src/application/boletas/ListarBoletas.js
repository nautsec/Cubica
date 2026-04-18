/**
 * Caso de uso: listar boletas electrónicas con filtros opcionales.
 */
export class ListarBoletas {
  /** @param {import('../../domain/boletas/IBoletaRepository.js').IBoletaRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {{ estado?: string }} [filtros]
   * @returns {Promise<import('../../domain/boletas/Boleta.js').Boleta[]>}
   */
  async ejecutar(filtros = {}) {
    return this.repo.listar(filtros);
  }
}
