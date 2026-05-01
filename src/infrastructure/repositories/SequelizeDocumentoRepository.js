import { IDocumentoRepository } from '../../domain/documentos/IDocumentoRepository.js';
import { DocumentoGenerado } from '../../domain/documentos/DocumentoGenerado.js';
import DocumentoGeneradoModel from '../database/models/DocumentoGeneradoModel.js';
import { Op } from 'sequelize';

export class SequelizeDocumentoRepository extends IDocumentoRepository {
  #toEntity(model) {
    const data = model.toJSON();
    return new DocumentoGenerado({
      id: data.id,
      tipo: data.tipo,
      referenciaId: data.referenciaId,
      referenciaNombre: data.referenciaNombre,
      contenidoHtml: data.contenidoHtml,
      generadoPor: data.generadoPor,
      generadoEn: data.generadoEn,
      createdAt: data.createdAt,
    });
  }

  async guardar(documento) {
    const created = await DocumentoGeneradoModel.create({
      tipo: documento.tipo,
      referenciaId: documento.referenciaId,
      referenciaNombre: documento.referenciaNombre,
      contenidoHtml: documento.contenidoHtml,
      generadoPor: documento.generadoPor ?? null,
      generadoEn: documento.generadoEn ?? new Date(),
    });
    return this.#toEntity(created);
  }

  async listar({ tipo, referenciaId, page = 1, limit = 50 } = {}) {
    const where = {};
    if (tipo) where.tipo = tipo;
    if (referenciaId) where.referenciaId = Number(referenciaId);

    const rows = await DocumentoGeneradoModel.findAll({
      where,
      order: [['generadoEn', 'DESC']],
      limit,
      offset: (page - 1) * limit,
      // No incluimos contenidoHtml en el listado (puede ser muy grande)
      attributes: { exclude: ['contenidoHtml'] },
    });
    return rows.map((r) => this.#toEntity(r));
  }

  async buscarPorId(id) {
    const model = await DocumentoGeneradoModel.findByPk(id);
    return model ? this.#toEntity(model) : null;
  }

  async buscarPorReferencia(tipo, referenciaId) {
    const rows = await DocumentoGeneradoModel.findAll({
      where: { tipo, referenciaId: Number(referenciaId) },
      order: [['generadoEn', 'DESC']],
      attributes: { exclude: ['contenidoHtml'] },
    });
    return rows.map((r) => this.#toEntity(r));
  }
}
