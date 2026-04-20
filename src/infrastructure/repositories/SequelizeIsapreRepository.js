import { IIsapreRepository } from '../../domain/rrhh/IIsapreRepository.js';
import { Isapre } from '../../domain/rrhh/Isapre.js';
import IsapreModel from '../database/models/IsapreModel.js';

export class SequelizeIsapreRepository extends IIsapreRepository {
  #toEntity(model) {
    if (!model) return null;
    return new Isapre(model.toJSON());
  }

  async guardar(isapre) {
    isapre.validar();

    const campos = {
      codigo: isapre.codigo,
      nombre: isapre.nombre,
      estado: isapre.estado,
    };

    if (isapre.id) {
      const [, [updated]] = await IsapreModel.update(campos, {
        where: { id: isapre.id },
        returning: true,
      });
      return this.#toEntity(updated);
    }

    const created = await IsapreModel.create(campos);
    return this.#toEntity(created);
  }

  async buscarPorId(id) {
    const model = await IsapreModel.findByPk(id);
    return this.#toEntity(model);
  }

  async buscarPorCodigo(codigo) {
    const model = await IsapreModel.findOne({ where: { codigo } });
    return this.#toEntity(model);
  }

  async listar(filtros = {}) {
    const where = {};
    if (filtros.estado) where.estado = filtros.estado;

    const rows = await IsapreModel.findAll({
      where,
      order: [['nombre', 'ASC']],
    });

    return rows.map((r) => this.#toEntity(r));
  }

  async eliminar(id) {
    await IsapreModel.destroy({ where: { id } });
  }
}
