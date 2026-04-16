import { ITareaRepository } from '../../domain/proyectos/ITareaRepository.js';
import { Tarea } from '../../domain/proyectos/Tarea.js';
import TareaModel from '../database/models/TareaModel.js';

export class SequelizeTareaRepository extends ITareaRepository {
  #toEntity(model) {
    return new Tarea(model.toJSON());
  }

  async guardar(tarea) {
    if (tarea.id) {
      const [, [updated]] = await TareaModel.update(tarea, {
        where: { id: tarea.id },
        returning: true,
      });
      return this.#toEntity(updated);
    }
    const created = await TareaModel.create(tarea);
    return this.#toEntity(created);
  }

  async buscarPorId(id) {
    const model = await TareaModel.findByPk(id);
    return model ? this.#toEntity(model) : null;
  }

  async listarPorProyecto(proyectoId) {
    const rows = await TareaModel.findAll({
      where: { proyectoId },
      order: [['createdAt', 'ASC']],
    });
    return rows.map((r) => this.#toEntity(r));
  }

  async eliminar(id) {
    await TareaModel.destroy({ where: { id } });
  }
}
