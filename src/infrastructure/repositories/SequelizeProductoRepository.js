import sequelize from '../database/connection.js';
import { Op } from 'sequelize';
import { IProductoRepository } from '../../domain/inventario/IProductoRepository.js';
import { Producto } from '../../domain/inventario/Producto.js';
import ProductoModel from '../database/models/ProductoModel.js';

export class SequelizeProductoRepository extends IProductoRepository {
  #toEntity(model) {
    const data = model.toJSON();
    return new Producto({
      ...data,
      stockActual: parseFloat(data.stockActual),
      stockMinimo: parseFloat(data.stockMinimo),
    });
  }

  /** @returns {Promise<number>} */
  async contarTotal() {
    return ProductoModel.count();
  }

  async #siguienteNumero(transaction) {
    const maxId = (await ProductoModel.max('id', { transaction })) ?? 0;
    return `PRD-${String(maxId + 1).padStart(6, '0')}`;
  }

  async guardar(producto, { transaction } = {}) {
    if (producto.id) {
      const [, [updated]] = await ProductoModel.update(producto, {
        where: { id: producto.id },
        returning: true,
        transaction,
      });
      return this.#toEntity(updated);
    }
    const codigo = await this.#siguienteNumero(transaction);
    const created = await ProductoModel.create({ ...producto, codigo }, { transaction });
    return this.#toEntity(created);
  }

  async buscarPorId(id) {
    const model = await ProductoModel.findByPk(id);
    return model ? this.#toEntity(model) : null;
  }

  async buscarPorCodigo(codigo) {
    const model = await ProductoModel.findOne({ where: { codigo } });
    return model ? this.#toEntity(model) : null;
  }

  async listar(filtros = {}) {
    const where = {};
    if (filtros.categoria) where.categoria = filtros.categoria;
    if (filtros.activo !== undefined) where.activo = filtros.activo;
    if (filtros.stockBajo) where.stockActual = { [Op.lte]: sequelize.col('stock_minimo') };
    if (filtros.buscar) {
      where[Op.or] = [
        { nombre: { [Op.iLike]: `%${filtros.buscar}%` } },
        { codigo: { [Op.iLike]: `%${filtros.buscar}%` } },
      ];
    }
    const rows = await ProductoModel.findAll({ where, order: [['nombre', 'ASC']] });
    return rows.map((r) => this.#toEntity(r));
  }

  async eliminar(id, { transaction } = {}) {
    await ProductoModel.destroy({ where: { id }, transaction });
  }
}
