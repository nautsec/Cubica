import { IOportunidadRepository } from '../../domain/clientes/IOportunidadRepository.js';
import { Oportunidad } from '../../domain/clientes/Oportunidad.js';
import OportunidadModel from '../database/models/OportunidadModel.js';

export class SequelizeOportunidadRepository extends IOportunidadRepository {
  #toEntity(model) {
    return new Oportunidad(model.toJSON());
  }

  async guardar(oportunidad) {
    if (oportunidad.id) {
      const [, [updated]] = await OportunidadModel.update(oportunidad, {
        where: { id: oportunidad.id },
        returning: true,
      });
      return this.#toEntity(updated);
    }
    const created = await OportunidadModel.create(oportunidad);
    return this.#toEntity(created);
  }

  async buscarPorId(id) {
    const model = await OportunidadModel.findByPk(id);
    return model ? this.#toEntity(model) : null;
  }

  async listar(filtros = {}) {
    const where = {};
    if (filtros.clienteId) where.clienteId = filtros.clienteId;
    if (filtros.etapa) where.etapa = filtros.etapa;
    const rows = await OportunidadModel.findAll({ where, order: [['createdAt', 'DESC']] });
    return rows.map((r) => this.#toEntity(r));
  }

  async eliminar(id) {
    await OportunidadModel.destroy({ where: { id } });
  }
}
