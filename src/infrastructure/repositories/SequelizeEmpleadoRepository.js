import { IEmpleadoRepository } from '../../domain/rrhh/IEmpleadoRepository.js';
import { Empleado } from '../../domain/rrhh/Empleado.js';
import EmpleadoModel from '../database/models/EmpleadoModel.js';

export class SequelizeEmpleadoRepository extends IEmpleadoRepository {
  #toEntity(model) {
    return new Empleado(model.toJSON());
  }

  async guardar(empleado) {
    if (empleado.id) {
      const [, [updated]] = await EmpleadoModel.update(
        {
          rut: empleado.rut,
          nombre: empleado.nombre,
          apellidoPaterno: empleado.apellidoPaterno,
          apellidoMaterno: empleado.apellidoMaterno,
          email: empleado.email,
          telefono: empleado.telefono,
          cargo: empleado.cargo,
          departamento: empleado.departamento,
          fechaIngreso: empleado.fechaIngreso,
          fechaSalida: empleado.fechaSalida,
          estado: empleado.estado,
          tipoContrato: empleado.tipoContrato,
          sueldoBase: empleado.sueldoBase,
        },
        { where: { id: empleado.id }, returning: true },
      );
      return this.#toEntity(updated);
    }
    const created = await EmpleadoModel.create({
      rut: empleado.rut,
      nombre: empleado.nombre,
      apellidoPaterno: empleado.apellidoPaterno,
      apellidoMaterno: empleado.apellidoMaterno,
      email: empleado.email,
      telefono: empleado.telefono,
      cargo: empleado.cargo,
      departamento: empleado.departamento,
      fechaIngreso: empleado.fechaIngreso,
      fechaSalida: empleado.fechaSalida,
      estado: empleado.estado,
      tipoContrato: empleado.tipoContrato,
      sueldoBase: empleado.sueldoBase,
    });
    return this.#toEntity(created);
  }

  async buscarPorId(id) {
    const model = await EmpleadoModel.findByPk(id);
    return model ? this.#toEntity(model) : null;
  }

  async listar(filtros = {}) {
    const where = {};
    if (filtros.estado) where.estado = filtros.estado;
    if (filtros.departamento) where.departamento = filtros.departamento;
    const rows = await EmpleadoModel.findAll({ where, order: [['apellidoPaterno', 'ASC'], ['nombre', 'ASC']] });
    return rows.map((r) => this.#toEntity(r));
  }

  async eliminar(id) {
    await EmpleadoModel.destroy({ where: { id } });
  }
}
