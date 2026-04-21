import { IProyectoRepository } from '../../domain/proyectos/IProyectoRepository.js';
import { Proyecto } from '../../domain/proyectos/Proyecto.js';
import ProyectoModel from '../database/models/ProyectoModel.js';

export class SequelizeProyectoRepository extends IProyectoRepository {
  #toEntity(model) {
    return new Proyecto(model.toJSON());
  }

  /** @returns {Promise<number>} */
  async contarTotal() {
    return ProyectoModel.count();
  }

  /** @param {string|number} clienteId @returns {Promise<number>} */
  async contarPorClienteId(clienteId) {
    return ProyectoModel.count({ where: { clienteId } });
  }

  async #siguienteNumero() {
    const maxId = (await ProyectoModel.max('id')) ?? 0;
    return `PRY-${String(maxId + 1).padStart(6, '0')}`;
  }

  async guardar(proyecto) {
    if (proyecto.id) {
      const [, [updated]] = await ProyectoModel.update(proyecto, {
        where: { id: proyecto.id },
        returning: true,
      });
      return this.#toEntity(updated);
    }
    const codigo = await this.#siguienteNumero();
    const created = await ProyectoModel.create({ ...proyecto, codigo });
    return this.#toEntity(created);
  }

  async buscarPorId(id) {
    const model = await ProyectoModel.findByPk(id);
    return model ? this.#toEntity(model) : null;
  }

  async listar(filtros = {}) {
    const where = {};
    if (filtros.estado) where.estado = filtros.estado;
    if (filtros.clienteId) where.clienteId = filtros.clienteId;
    const rows = await ProyectoModel.findAll({ where, order: [['createdAt', 'DESC']] });
    return rows.map((r) => this.#toEntity(r));
  }

  async eliminar(id) {
    await ProyectoModel.destroy({ where: { id } });
  }
}
