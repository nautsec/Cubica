/**
 * Puerto (interfaz) del repositorio de DocumentoGenerado.
 * La capa de dominio no depende de Sequelize ni de ninguna DB concreta.
 */
export class IDocumentoRepository {
  /**
   * Guarda un documento generado.
   * @param {import('./DocumentoGenerado.js').DocumentoGenerado} documento
   * @returns {Promise<import('./DocumentoGenerado.js').DocumentoGenerado>}
   */
  async guardar(documento) { throw new Error('No implementado'); }

  /**
   * Lista documentos con filtros opcionales.
   * @param {{ tipo?: string, referenciaId?: number, page?: number, limit?: number }} filtros
   * @returns {Promise<import('./DocumentoGenerado.js').DocumentoGenerado[]>}
   */
  async listar(filtros) { throw new Error('No implementado'); }

  /**
   * Busca un documento por ID.
   * @param {number} id
   * @returns {Promise<import('./DocumentoGenerado.js').DocumentoGenerado|null>}
   */
  async buscarPorId(id) { throw new Error('No implementado'); }

  /**
   * Busca todos los documentos asociados a una referencia (ej: todos los PDFs de la factura #5).
   * @param {string} tipo
   * @param {number} referenciaId
   * @returns {Promise<import('./DocumentoGenerado.js').DocumentoGenerado[]>}
   */
  async buscarPorReferencia(tipo, referenciaId) { throw new Error('No implementado'); }
}
