export class ObtenerDocumento {
  /** @param {import('../../domain/documentos/IDocumentoRepository.js').IDocumentoRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {number|string} id
   * @returns {Promise<import('../../domain/documentos/DocumentoGenerado.js').DocumentoGenerado|null>}
   */
  async ejecutar(id) {
    return this.repo.buscarPorId(Number(id));
  }
}
