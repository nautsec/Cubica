import { IEmpleadoRepository } from '../../domain/rrhh/IEmpleadoRepository.js';
import { Empleado } from '../../domain/rrhh/Empleado.js';
import { Afp } from '../../domain/rrhh/Afp.js';
import { Isapre } from '../../domain/rrhh/Isapre.js';
import EmpleadoModel from '../database/models/EmpleadoModel.js';
import AfpModel from '../database/models/AfpModel.js';
import IsapreModel from '../database/models/IsapreModel.js';
import HistorialLaboralModel from '../database/models/HistorialLaboralModel.js';

export class SequelizeEmpleadoRepository extends IEmpleadoRepository {
  #toEntity(model) {
    const json = model.toJSON();

    // Mapear relación AFP (si existe)
    let afp = null;
    if (json.afpRelacion) {
      afp = new Afp({
        id: json.afpRelacion.id,
        codigo: json.afpRelacion.codigo,
        nombre: json.afpRelacion.nombre,
        cotizacionObligatoria: json.afpRelacion.cotizacionObligatoria,
        comision: json.afpRelacion.comision,
        estado: json.afpRelacion.estado,
        vigenciaDesde: json.afpRelacion.vigenciaDesde,
        vigenciaHasta: json.afpRelacion.vigenciaHasta,
      });
    }

    // Mapear relación Isapre (si existe)
    let isapre = null;
    if (json.isapreRelacion) {
      isapre = new Isapre({
        id: json.isapreRelacion.id,
        codigo: json.isapreRelacion.codigo,
        nombre: json.isapreRelacion.nombre,
        estado: json.isapreRelacion.estado,
      });
    }

    return new Empleado({
      ...json,
      afpRelacion: afp,
      isapreRelacion: isapre,
    });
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
      // Previsión AFP
      afpId: empleado.afpId ?? null,
      tasaAfp: empleado.tasaAfp ?? 0.1,
      // Previsión Salud
      tipoPrevision: empleado.tipoPrevision ?? 'fonasa',
      isapreId: empleado.isapreId ?? null,
      planIsapre: empleado.planIsapre ?? null,
      cotizacionPactadaIsapre: empleado.cotizacionPactadaIsapre ?? null,
      cotizacionUfIsapre: empleado.cotizacionUfIsapre ?? null,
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
    try {
      const model = await EmpleadoModel.findByPk(id, {
        include: [
          { model: AfpModel, as: 'afpRelacion', required: false },
          { model: IsapreModel, as: 'isapreRelacion', required: false },
          { 
            model: HistorialLaboralModel, 
            as: 'historialLaboral', 
            required: false,
          },
        ],
        order: [
          [{ model: HistorialLaboralModel, as: 'historialLaboral' }, 'fechaCambio', 'DESC']
        ]
      });
      return model ? this.#toEntity(model) : null;
    } catch (error) {
      // Fallback si las migraciones AFP/Isapre no están ejecutadas
      if (error.message?.includes('afp_id') || error.message?.includes('isapre_id')) {
        console.warn('[WARNING] AFP/Isapre columns not found. Running without previsión includes.');
        const model = await EmpleadoModel.findByPk(id);
        return model ? this.#toEntity(model) : null;
      }
      throw error;
    }
  }

  async listar(filtros = {}) {
    const where = {};
    if (filtros.estado) where.estado = filtros.estado;
    if (filtros.departamento) where.departamento = filtros.departamento;
    
    try {
      const rows = await EmpleadoModel.findAll({
        where,
        include: [
          { model: AfpModel, as: 'afpRelacion', required: false },
          { model: IsapreModel, as: 'isapreRelacion', required: false },
        ],
        order: [['apellidoPaterno', 'ASC'], ['nombre', 'ASC']],
      });
      return rows.map((r) => this.#toEntity(r));
    } catch (error) {
      // Fallback si las migraciones AFP/Isapre no están ejecutadas
      if (error.message?.includes('afp_id') || error.message?.includes('isapre_id') || error.message?.includes('column') || error.message?.includes('does not exist')) {
        console.warn('[WARNING] AFP/Isapre columns not found. Running without previsión includes.');
        const rows = await EmpleadoModel.findAll({
          where,
          order: [['apellidoPaterno', 'ASC'], ['nombre', 'ASC']],
        });
        return rows.map((r) => this.#toEntity(r));
      }
      throw error;
    }
  }

  async eliminar(id) {
    await EmpleadoModel.destroy({ where: { id } });
  }
}
