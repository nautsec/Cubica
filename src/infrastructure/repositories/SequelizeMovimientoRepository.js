import { IMovimientoRepository } from '../../domain/inventario/IMovimientoRepository.js';
import { MovimientoStock } from '../../domain/inventario/MovimientoStock.js';
import MovimientoStockModel from '../database/models/MovimientoStockModel.js';

export class SequelizeMovimientoRepository extends IMovimientoRepository {
  #toEntity(model) {
    const data = model.toJSON();
    return new MovimientoStock({
      ...data,
      cantidad: parseFloat(data.cantidad),
      stockAnterior: parseFloat(data.stockAnterior),
      stockResultante: parseFloat(data.stockResultante),
    });
  }

  async guardar(movimiento, { transaction } = {}) {
    const created = await MovimientoStockModel.create(movimiento, { transaction });
    return this.#toEntity(created);
  }

  async listarPorProducto(productoId) {
    const rows = await MovimientoStockModel.findAll({
      where: { productoId },
      order: [['createdAt', 'DESC']],
    });
    return rows.map((r) => this.#toEntity(r));
  }

  async listar(filtros = {}) {
    const where = {};
    if (filtros.productoId) where.productoId = filtros.productoId;
    if (filtros.tipo) where.tipo = filtros.tipo;
    const rows = await MovimientoStockModel.findAll({ where, order: [['createdAt', 'DESC']], limit: 200 });
    return rows.map((r) => this.#toEntity(r));
  }
}
