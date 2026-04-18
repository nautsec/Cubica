import { ILiquidacionRepository } from '../../domain/rrhh/ILiquidacionRepository.js';
import { Liquidacion } from '../../domain/rrhh/Liquidacion.js';
import LiquidacionModel from '../database/models/LiquidacionModel.js';
import EmpleadoModel from '../database/models/EmpleadoModel.js';

export class SequelizeLiquidacionRepository extends ILiquidacionRepository {
  #toEntity(model) {
    return new Liquidacion(model.toJSON());
  }

  async guardar(liq) {
    if (liq.id) {
      const [, [updated]] = await LiquidacionModel.update(liq, {
        where: { id: liq.id },
        returning: true,
      });
      return this.#toEntity(updated);
    }
    const created = await LiquidacionModel.create(liq);
    return this.#toEntity(created);
  }

  async buscarPorId(id) {
    const model = await LiquidacionModel.findByPk(id, {
      include: [{ model: EmpleadoModel, as: 'empleado' }],
    });
    return model ? this.#toEntity(model) : null;
  }

  async listar(filtros = {}) {
    const where = {};
    if (filtros.empleadoId) where.empleadoId = filtros.empleadoId;
    if (filtros.periodo) where.periodo = filtros.periodo;
    if (filtros.estado) where.estado = filtros.estado;

    const rows = await LiquidacionModel.findAll({
      where,
      include: [{ model: EmpleadoModel, as: 'empleado' }],
      order: [['periodo', 'DESC'], ['empleadoId', 'ASC']],
    });
    return rows.map((r) => this.#toEntity(r));
  }

  async buscarPorEmpleadoYPeriodo(empleadoId, periodo) {
    const model = await LiquidacionModel.findOne({ where: { empleadoId, periodo } });
    return model ? this.#toEntity(model) : null;
  }

  async eliminar(id) {
    await LiquidacionModel.destroy({ where: { id } });
  }
}
