import { IFacturaRepository } from '../../domain/facturacion/IFacturaRepository.js';
import { Factura } from '../../domain/facturacion/Factura.js';
import FacturaModel from '../database/models/FacturaModel.js';

export class SequelizeFacturaRepository extends IFacturaRepository {
  #toEntity(model) {
    return new Factura(model.toJSON());
  }

  async guardar(factura) {
    if (factura.id) {
      const [, [updated]] = await FacturaModel.update(factura, {
        where: { id: factura.id },
        returning: true,
      });
      return this.#toEntity(updated);
    }
    const created = await FacturaModel.create(factura);
    return this.#toEntity(created);
  }

  async buscarPorId(id) {
    const model = await FacturaModel.findByPk(id);
    return model ? this.#toEntity(model) : null;
  }

  async listar(filtros = {}) {
    const where = {};
    if (filtros.estado) where.estado = filtros.estado;
    if (filtros.clienteId) where.clienteId = filtros.clienteId;
    const rows = await FacturaModel.findAll({ where, order: [['createdAt', 'DESC']] });
    return rows.map((r) => this.#toEntity(r));
  }

  async eliminar(id) {
    await FacturaModel.destroy({ where: { id } });
  }
}
