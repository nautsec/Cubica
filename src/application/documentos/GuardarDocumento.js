import { DocumentoGenerado } from '../../domain/documentos/DocumentoGenerado.js';

export class GuardarDocumento {
  /** @param {import('../../domain/documentos/IDocumentoRepository.js').IDocumentoRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {{ tipo: string, referenciaId: number, referenciaNombre: string, contenidoHtml: string, generadoPor?: number|null }} dto
   * @returns {Promise<import('../../domain/documentos/DocumentoGenerado.js').DocumentoGenerado>}
   */
  async ejecutar(dto) {
    const documento = new DocumentoGenerado({
      tipo: dto.tipo,
      referenciaId: dto.referenciaId,
      referenciaNombre: dto.referenciaNombre,
      contenidoHtml: dto.contenidoHtml,
      generadoPor: dto.generadoPor ?? null,
      generadoEn: new Date().toISOString(),
    });

    const { valido, errores } = documento.validar();
    if (!valido) {
      // Fallo silencioso: no interrumpir la respuesta al usuario por un error de persistencia documental
      console.error('[GuardarDocumento] Validación fallida:', errores.join(', '));
      return null;
    }

    return this.repo.guardar(documento);
  }
}
