export class ListarDocumentos {
  /** @param {import('../../domain/documentos/IDocumentoRepository.js').IDocumentoRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {{ tipo?: string, referenciaId?: number, page?: number, limit?: number }} filtros
   * @returns {Promise<import('../../domain/documentos/DocumentoGenerado.js').DocumentoGenerado[]>}
   */
  async ejecutar(filtros = {}) {
    return this.repo.listar(filtros);
  }
}
