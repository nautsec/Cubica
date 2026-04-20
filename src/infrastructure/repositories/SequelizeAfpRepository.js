import { IAfpRepository } from '../../domain/rrhh/IAfpRepository.js';
import { Afp } from '../../domain/rrhh/Afp.js';
import AfpModel from '../database/models/AfpModel.js';

export class SequelizeAfpRepository extends IAfpRepository {
  #toEntity(model) {
    if (!model) return null;
    return new Afp(model.toJSON());
  }

  async guardar(afp) {
    afp.validar(); // Validar reglas de negocio

    const campos = {
      codigo: afp.codigo,
      nombre: afp.nombre,
      cotizacionObligatoria: afp.cotizacionObligatoria,
      comision: afp.comision,
      estado: afp.estado,
      vigenciaDesde: afp.vigenciaDesde,
      vigenciaHasta: afp.vigenciaHasta,
    };

    if (afp.id) {
      const [, [updated]] = await AfpModel.update(campos, {
        where: { id: afp.id },
        returning: true,
      });
      return this.#toEntity(updated);
    }

    const created = await AfpModel.create(campos);
    return this.#toEntity(created);
  }

  async buscarPorId(id) {
    const model = await AfpModel.findByPk(id);
    return this.#toEntity(model);
  }

  async buscarPorCodigo(codigo) {
    const model = await AfpModel.findOne({ where: { codigo } });
    return this.#toEntity(model);
  }

  async listar(filtros = {}) {
    const where = {};
    if (filtros.estado) where.estado = filtros.estado;

    const rows = await AfpModel.findAll({
      where,
      order: [['nombre', 'ASC']],
    });

    return rows.map((r) => this.#toEntity(r));
  }

  async eliminar(id) {
    await AfpModel.destroy({ where: { id } });
  }
}
