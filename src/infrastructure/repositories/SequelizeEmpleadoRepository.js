import { IEmpleadoRepository } from '../../domain/rrhh/IEmpleadoRepository.js';
import { Empleado } from '../../domain/rrhh/Empleado.js';
import EmpleadoModel from '../database/models/EmpleadoModel.js';

export class SequelizeEmpleadoRepository extends IEmpleadoRepository {
  #toEntity(model) {
    return new Empleado(model.toJSON());
  }

  /** @returns {Promise<number>} */
  async contarTotal() {
    return EmpleadoModel.count();
  }

  async guardar(empleado) {
    const campos = {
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
      // Datos personales
      fechaNacimiento: empleado.fechaNacimiento ?? null,
      genero: empleado.genero ?? null,
      direccion: empleado.direccion ?? null,
      comunaResidencia: empleado.comunaResidencia ?? null,
      // Previsión
      afp: empleado.afp ?? null,
      tasaAfp: empleado.tasaAfp ?? 0.1,
      previsionSalud: empleado.previsionSalud ?? 'Fonasa',
      tasaSalud: empleado.tasaSalud ?? 0.07,
      // Datos de pago
      banco: empleado.banco ?? null,
      tipoCuenta: empleado.tipoCuenta ?? null,
      numeroCuenta: empleado.numeroCuenta ?? null,
      // Contacto de emergencia
      nombreContactoEmergencia: empleado.nombreContactoEmergencia ?? null,
      telefonoContactoEmergencia: empleado.telefonoContactoEmergencia ?? null,
    };

    if (empleado.id) {
      const [, [updated]] = await EmpleadoModel.update(
        campos,
        { where: { id: empleado.id }, returning: true },
      );
      return this.#toEntity(updated);
    }
    const created = await EmpleadoModel.create(campos);
    // Generar código correlativo con el ID asignado por la BD (sin race condition)
    const codigo = `EMP-${String(created.id).padStart(6, '0')}`;
    await EmpleadoModel.update({ codigo }, { where: { id: created.id } });
    return this.#toEntity(await EmpleadoModel.findByPk(created.id));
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
