import { IFacturaRepository } from '../../domain/facturacion/IFacturaRepository.js';
import { Factura } from '../../domain/facturacion/Factura.js';
import FacturaModel from '../database/models/FacturaModel.js';

export class SequelizeFacturaRepository extends IFacturaRepository {
  #toEntity(model) {
    return new Factura(model.toJSON());
  }

  /** Genera el siguiente número correlativo en formato FAC-000001 */
  async contarTotal() {
    return FacturaModel.count();
  }

  async #siguienteNumero() {
    const maxId = (await FacturaModel.max('id')) ?? 0;
    return `FAC-${String(maxId + 1).padStart(6, '0')}`;
  }

  async guardar(factura) {
    if (factura.id) {
      const [, [updated]] = await FacturaModel.update(factura, {
        where: { id: factura.id },
        returning: true,
      });
      return this.#toEntity(updated);
    }
    const numero = await this.#siguienteNumero();
    const created = await FacturaModel.create({ ...factura, numero });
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
