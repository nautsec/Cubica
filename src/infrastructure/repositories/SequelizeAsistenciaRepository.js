import { Op } from 'sequelize';
import { IAsistenciaRepository } from '../../domain/rrhh/IAsistenciaRepository.js';
import { Asistencia } from '../../domain/rrhh/Asistencia.js';
import AsistenciaModel from '../database/models/AsistenciaModel.js';
import EmpleadoModel from '../database/models/EmpleadoModel.js';

export class SequelizeAsistenciaRepository extends IAsistenciaRepository {
  #toEntity(model) {
    return new Asistencia(model.toJSON());
  }

  async guardar(asistencia) {
    // Upsert por empleadoId + fecha (constraint único)
    const [model] = await AsistenciaModel.upsert({
      id: asistencia.id ?? undefined,
      empleadoId: asistencia.empleadoId,
      fecha: asistencia.fecha,
      tipo: asistencia.tipo,
      horasExtra: asistencia.horasExtra,
      observaciones: asistencia.observaciones,
    }, { returning: true });
    return this.#toEntity(model);
  }

  async buscarPorId(id) {
    const model = await AsistenciaModel.findByPk(id, {
      include: [{ model: EmpleadoModel, as: 'empleado' }],
    });
    return model ? this.#toEntity(model) : null;
  }

  async listar(filtros = {}) {
    const where = {};
    if (filtros.empleadoId) where.empleadoId = filtros.empleadoId;
    if (filtros.tipo) where.tipo = filtros.tipo;
    if (filtros.periodo) {
      // Filtrar por período AAAAMM
      const año = filtros.periodo.slice(0, 4);
      const mes = filtros.periodo.slice(4, 6);
      const inicio = `${año}-${mes}-01`;
      const fin = new Date(Number(año), Number(mes), 0).toISOString().slice(0, 10);
      where.fecha = { [Op.between]: [inicio, fin] };
    }
    const rows = await AsistenciaModel.findAll({
      where,
      include: [{ model: EmpleadoModel, as: 'empleado' }],
      order: [['fecha', 'DESC']],
    });
    return rows.map((r) => this.#toEntity(r));
  }

  async listarPorEmpleadoYPeriodo(empleadoId, periodo) {
    const año = periodo.slice(0, 4);
    const mes = periodo.slice(4, 6);
    const inicio = `${año}-${mes}-01`;
    const fin = new Date(Number(año), Number(mes), 0).toISOString().slice(0, 10);

    const rows = await AsistenciaModel.findAll({
      where: {
        empleadoId,
        fecha: { [Op.between]: [inicio, fin] },
      },
      order: [['fecha', 'ASC']],
    });
    return rows.map((r) => this.#toEntity(r));
  }

  async eliminar(id) {
    await AsistenciaModel.destroy({ where: { id } });
  }
}
