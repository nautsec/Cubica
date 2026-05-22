import { ILiquidacionRepository } from '../../domain/rrhh/ILiquidacionRepository.js';
import { Liquidacion } from '../../domain/rrhh/Liquidacion.js';
import LiquidacionModel from '../database/models/LiquidacionModel.js';
import EmpleadoModel from '../database/models/EmpleadoModel.js';
import DocumentoGeneradoModel from '../database/models/DocumentoGeneradoModel.js';

export class SequelizeLiquidacionRepository extends ILiquidacionRepository {
  #toEntity(model) {
    return new Liquidacion(model.toJSON());
  }

  async guardar(liq) {
    const data = {
      empleadoId: liq.empleadoId,
      periodo: liq.periodo,
      sueldoBase: liq.sueldoBase,
      diasTrabajados: liq.diasTrabajados,
      diasHabiles: liq.diasHabiles,
      horasExtra: liq.horasExtra,
      valorHoraExtra: liq.valorHoraExtra,
      bonoProduccion: liq.bonoProduccion,
      bonoAsistencia: liq.bonoAsistencia,
      otrosHaberes: liq.otrosHaberes,
      montoGratificacion: liq.montoGratificacion,
      tasaAfp: liq.tasaAfp,
      montoAfp: liq.montoAfp,
      tasaSalud: liq.tasaSalud,
      montoSalud: liq.montoSalud,
      montoImpuesto: liq.montoImpuesto,
      montoAfcEmpleado: liq.montoAfcEmpleado,
      montoAfcEmpleador: liq.montoAfcEmpleador,
      otrosDescuentos: liq.otrosDescuentos,
      totalHaberes: liq.totalHaberes,
      totalDescuentos: liq.totalDescuentos,
      montoLiquido: liq.montoLiquido,
      estado: liq.estado,
      fechaPago: liq.fechaPago,
      notas: liq.notas,
      documentoId: liq.documentoId,
    };

    if (liq.id) {
      const [, [updated]] = await LiquidacionModel.update(data, {
        where: { id: liq.id },
        returning: true,
      });
      return this.#toEntity(updated);
    }
    const created = await LiquidacionModel.create(data);
    return this.#toEntity(created);
  }

  async buscarPorId(id) {
    const model = await LiquidacionModel.findByPk(id, {
      include: [
        { model: EmpleadoModel, as: 'empleado' },
        { model: DocumentoGeneradoModel, as: 'documento' }
      ],
    });
    return model ? this.#toEntity(model) : null;
  }

  async listar(filtros = {}) {
    const where = {};
    if (filtros.empleadoId) where.empleadoId = filtros.empleadoId;
    
    // Filtro por Mes y Año (convertir a AAAAMM)
    if (filtros.mes && filtros.anio) {
      const periodoStr = String(filtros.anio) + String(filtros.mes).padStart(2, '0');
      where.periodo = periodoStr;
    } else if (filtros.periodo) {
      where.periodo = filtros.periodo;
    }
    
    if (filtros.estado) where.estado = filtros.estado;

    const rows = await LiquidacionModel.findAll({
      where,
      include: [
        { model: EmpleadoModel, as: 'empleado' },
        { model: DocumentoGeneradoModel, as: 'documento' }
      ],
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
