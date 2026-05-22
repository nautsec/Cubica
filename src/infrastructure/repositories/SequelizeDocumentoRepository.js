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

  async listar({ tipo, referenciaId, mes, anio, page = 1, limit = 50 } = {}) {
    const where = {};
    if (tipo) where.tipo = tipo;
    if (referenciaId) where.referenciaId = Number(referenciaId);

    // Filtro por Mes y Año (basado en generadoEn)
    if (mes && anio) {
      const startDate = new Date(anio, mes - 1, 1);
      const endDate = new Date(anio, mes, 0, 23, 59, 59);
      where.generadoEn = { [Op.between]: [startDate, endDate] };
    }

    const rows = await DocumentoGeneradoModel.findAll({
      where,
      include: [{ model: (await import('../database/models/UsuarioModel.js')).default, as: 'usuario', attributes: ['nombre', 'email'] }],
      order: [['generadoEn', 'DESC']],
      limit,
      offset: (page - 1) * limit,
      attributes: { exclude: ['contenidoHtml'] },
    });
    
    return rows.map((r) => {
      const entity = this.#toEntity(r);
      if (r.usuario) {
        entity.usuarioNombre = r.usuario.nombre;
      }
      return entity;
    });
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
