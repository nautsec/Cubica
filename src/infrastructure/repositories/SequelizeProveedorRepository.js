import { IProveedorRepository } from '../../domain/gastos/IProveedorRepository.js';
import { Proveedor } from '../../domain/gastos/Proveedor.js';
import ProveedorModel from '../database/models/ProveedorModel.js';
import { Op } from 'sequelize';

export class SequelizeProveedorRepository extends IProveedorRepository {
  #toEntity(model) {
    return new Proveedor(model.toJSON());
  }

  async guardar(proveedor) {
    if (proveedor.id) {
      const [, [updated]] = await ProveedorModel.update(proveedor, {
        where: { id: proveedor.id },
        returning: true,
      });
      return this.#toEntity(updated);
    }
    const created = await ProveedorModel.create(proveedor);
    return this.#toEntity(created);
  }

  async buscarPorId(id) {
    const model = await ProveedorModel.findByPk(id);
    return model ? this.#toEntity(model) : null;
  }

  async buscarPorRut(rut) {
    const model = await ProveedorModel.findOne({ where: { rut } });
    return model ? this.#toEntity(model) : null;
  }

  async listar(filtros = {}) {
    const where = {};
    if (filtros.activo !== undefined) where.activo = filtros.activo;
    if (filtros.busqueda) {
      where[Op.or] = [
        { rut: { [Op.iLike]: `%${filtros.busqueda}%` } },
        { razonSocial: { [Op.iLike]: `%${filtros.busqueda}%` } },
        { nombreFantasia: { [Op.iLike]: `%${filtros.busqueda}%` } },
      ];
    }
    const rows = await ProveedorModel.findAll({ where, order: [['razonSocial', 'ASC']] });
    return rows.map((r) => this.#toEntity(r));
  }

  async eliminar(id) {
    await ProveedorModel.destroy({ where: { id } });
  }

  async buscarOCrear(datos) {
    const [model, creado] = await ProveedorModel.findOrCreate({
      where: { rut: datos.rut },
      defaults: {
        razonSocial: datos.razonSocial ?? datos.rut,
        giro: datos.giro ?? null,
        tipoPersona: datos.tipoPersona ?? 'persona_juridica',
      },
    });
    return { proveedor: this.#toEntity(model), creado };
  }
}
