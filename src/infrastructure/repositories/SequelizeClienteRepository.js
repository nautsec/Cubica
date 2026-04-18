import { Op } from 'sequelize';
import { IClienteRepository } from '../../domain/clientes/IClienteRepository.js';
import { Cliente } from '../../domain/clientes/Cliente.js';
import ClienteModel from '../database/models/ClienteModel.js';

export class SequelizeClienteRepository extends IClienteRepository {
  #toEntity(model) {
    return new Cliente(model.toJSON());
  }

  async guardar(cliente) {
    if (cliente.id) {
      const [, [updated]] = await ClienteModel.update(cliente, {
        where: { id: cliente.id },
        returning: true,
      });
      return this.#toEntity(updated);
    }
    const created = await ClienteModel.create(cliente);
    return this.#toEntity(created);
  }

  async buscarPorId(id) {
    const model = await ClienteModel.findByPk(id);
    return model ? this.#toEntity(model) : null;
  }

  async buscarPorRut(rut) {
    const model = await ClienteModel.findOne({ where: { rut } });
    return model ? this.#toEntity(model) : null;
  }

  async listar(filtros = {}) {
    const where = {};
    if (filtros.estado) where.estado = filtros.estado;
    if (filtros.tipo) where.tipo = filtros.tipo;
    if (filtros.busqueda) {
      const like = { [Op.iLike]: `%${filtros.busqueda}%` };
      where[Op.or] = [
        { nombre: like },
        { rut: like },
        { email: like },
        { codigo: like },
      ];
    }
    const rows = await ClienteModel.findAll({ where, order: [['createdAt', 'DESC']] });
    return rows.map((r) => this.#toEntity(r));
  }

  async eliminar(id) {
    await ClienteModel.destroy({ where: { id } });
  }
}
