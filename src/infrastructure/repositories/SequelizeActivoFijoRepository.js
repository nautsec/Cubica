import { IActivoFijoRepository } from '../../domain/contabilidad/IActivoFijoRepository.js';
import { ActivoFijo } from '../../domain/contabilidad/ActivoFijo.js';
import ActivoFijoModel from '../database/models/ActivoFijoModel.js';
import DepreciacionActivoModel from '../database/models/DepreciacionActivoModel.js';

export class SequelizeActivoFijoRepository extends IActivoFijoRepository {
  #toEntity(model) {
    const d = model.toJSON();
    return new ActivoFijo({
      id: d.id,
      nombre: d.nombre,
      descripcion: d.descripcion,
      categoria: d.categoria,
      valorCompra: Number(d.valorCompra),
      valorResidual: Number(d.valorResidual),
      fechaAdquisicion: d.fechaAdquisicion,
      vidaUtilMeses: d.vidaUtilMeses,
      metodoDepreciacion: d.metodoDepreciacion,
      depreciacionAcumulada: Number(d.depreciacionAcumulada),
      activo: d.activo,
    });
  }

  async guardar(activo) {
    if (activo.id) {
      const [, [updated]] = await ActivoFijoModel.update(
        {
          nombre: activo.nombre,
          descripcion: activo.descripcion,
          categoria: activo.categoria,
          valorCompra: activo.valorCompra,
          valorResidual: activo.valorResidual,
          fechaAdquisicion: activo.fechaAdquisicion,
          vidaUtilMeses: activo.vidaUtilMeses,
          metodoDepreciacion: activo.metodoDepreciacion,
          depreciacionAcumulada: activo.depreciacionAcumulada,
          activo: activo.activo,
        },
        { where: { id: activo.id }, returning: true }
      );
      return this.#toEntity(updated);
    }
    const created = await ActivoFijoModel.create({
      nombre: activo.nombre,
      descripcion: activo.descripcion,
      categoria: activo.categoria,
      valorCompra: activo.valorCompra,
      valorResidual: activo.valorResidual,
      fechaAdquisicion: activo.fechaAdquisicion,
      vidaUtilMeses: activo.vidaUtilMeses,
      metodoDepreciacion: activo.metodoDepreciacion,
      activo: true,
    });
    return this.#toEntity(created);
  }

  async buscarPorId(id) {
    const model = await ActivoFijoModel.findByPk(id);
    return model ? this.#toEntity(model) : null;
  }

  async listar() {
    const rows = await ActivoFijoModel.findAll({ order: [['fecha_adquisicion', 'DESC']] });
    return rows.map((r) => this.#toEntity(r));
  }

  async eliminar(id) {
    await ActivoFijoModel.destroy({ where: { id } });
  }

  async guardarDepreciacion({ activoId, periodo, cuota, metodo, asientoId }) {
    await DepreciacionActivoModel.create({ activoId, periodo, cuota, metodo, asientoId: asientoId ?? null });
    // Actualizar depreciacion acumulada del activo
    await ActivoFijoModel.increment('depreciacion_acumulada', { by: cuota, where: { id: activoId } });
  }

  async listarDepreciaciones(activoId) {
    const rows = await DepreciacionActivoModel.findAll({
      where: { activoId },
      order: [['periodo', 'ASC']],
    });
    return rows.map((r) => r.toJSON());
  }

  async existeDepreciacion(activoId, periodo) {
    const count = await DepreciacionActivoModel.count({ where: { activoId, periodo } });
    return count > 0;
  }
}
