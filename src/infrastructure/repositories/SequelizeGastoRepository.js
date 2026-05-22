import { Op } from 'sequelize';
import { IGastoRepository } from '../../domain/gastos/IGastoRepository.js';
import { Gasto } from '../../domain/gastos/Gasto.js';
import GastoModel from '../database/models/GastoModel.js';

export class SequelizeGastoRepository extends IGastoRepository {
  #toEntity(model) {
    return new Gasto(model.toJSON());
  }

  async guardar(gasto, { transaction } = {}) {
    if (gasto.id) {
      const [, [updated]] = await GastoModel.update(gasto, {
        where: { id: gasto.id },
        returning: true,
        transaction,
      });
      return this.#toEntity(updated);
    }
    const created = await GastoModel.create(gasto, { transaction });
    return this.#toEntity(created);
  }

  async buscarPorId(id) {
    const model = await GastoModel.findByPk(id);
    return model ? this.#toEntity(model) : null;
  }

  async listar(filtros = {}) {
    const where = {};
    if (filtros.periodo) where.periodoRcv = filtros.periodo;
    if (filtros.rutProveedor) where.rutProveedor = { [Op.iLike]: `%${filtros.rutProveedor}%` };
    if (filtros.categoria) where.categoria = filtros.categoria;
    if (filtros.proyectoId) where.proyectoId = filtros.proyectoId;
    if (filtros.tipoDte) where.tipoDte = filtros.tipoDte;
    if (filtros.origen) where.origen = filtros.origen;
    if (filtros.estadoRcv) where.estadoRcv = filtros.estadoRcv;

    const rows = await GastoModel.findAll({ where, order: [['fechaEmision', 'DESC']] });
    return rows.map((r) => this.#toEntity(r));
  }

  async eliminar(id, { transaction } = {}) {
    await GastoModel.destroy({ where: { id }, transaction });
  }

  async importarLote(gastos, { transaction } = {}) {
    let insertados = 0;
    let duplicados = 0;
    const creados = [];

    for (const gasto of gastos) {
      const [model, created] = await GastoModel.findOrCreate({
        where: {
          rutProveedor: gasto.rutProveedor,
          tipoDte: gasto.tipoDte,
          folio: gasto.folio,
        },
        defaults: gasto,
        transaction,
      });
      if (created) {
        insertados++;
        creados.push(this.#toEntity(model));
      } else {
        duplicados++;
      }
    }

    return { insertados, duplicados, creados };
  }
}
