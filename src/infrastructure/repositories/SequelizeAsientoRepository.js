import { IAsientoRepository } from '../../domain/contabilidad/IAsientoRepository.js';
import { AsientoContable } from '../../domain/contabilidad/AsientoContable.js';
import { LineaAsiento } from '../../domain/contabilidad/LineaAsiento.js';
import sequelize from '../database/connection.js';
import AsientoContableModel from '../database/models/AsientoContableModel.js';
import LineaAsientoModel from '../database/models/LineaAsientoModel.js';
import CuentaContableModel from '../database/models/CuentaContableModel.js';
import '../database/models/associations.js';

export class SequelizeAsientoRepository extends IAsientoRepository {
  #toEntity(model) {
    const data = model.toJSON();
    return new AsientoContable({
      id: data.id,
      numero: data.numero,
      fecha: data.fecha,
      concepto: data.concepto,
      estado: data.estado,
      tipo: data.tipo ?? 'diario',
      periodo: data.periodo,
      facturaId: data.facturaId,
      gastoId: data.gastoId,
      lineas: (data.lineas ?? []).map(
        (l) => new LineaAsiento({ id: l.id, cuentaId: l.cuentaId, debe: Number(l.debe), haber: Number(l.haber) })
      ),
    });
  }

  /** @returns {Promise<number>} */
  async contarTotal() {
    return AsientoContableModel.count();
  }

  async guardar(asiento) {
    return sequelize.transaction(async (t) => {
      let asientoModel;

      const modelData = {
        fecha: asiento.fecha,
        concepto: asiento.concepto,
        estado: asiento.estado,
        tipo: asiento.tipo,
        periodo: asiento.periodo,
        facturaId: asiento.facturaId,
        gastoId: asiento.gastoId,
      };

      if (asiento.id) {
        await AsientoContableModel.update(modelData, { where: { id: asiento.id }, transaction: t });
        await LineaAsientoModel.destroy({ where: { asientoId: asiento.id }, transaction: t });
        asientoModel = await AsientoContableModel.findByPk(asiento.id, { transaction: t });
      } else {
        asientoModel = await AsientoContableModel.create(modelData, { transaction: t });
        // Generar numero correlativo con el ID asignado por la BD (sin race condition)
        const numero = `ASI-${String(asientoModel.id).padStart(6, '0')}`;
        await AsientoContableModel.update({ numero }, { where: { id: asientoModel.id }, transaction: t });
        asientoModel.numero = numero;
      }

      await LineaAsientoModel.bulkCreate(
        asiento.lineas.map((l) => ({
          asientoId: asientoModel.id,
          cuentaId: l.cuentaId,
          debe: l.debe,
          haber: l.haber,
        })),
        { transaction: t }
      );

      const full = await AsientoContableModel.findByPk(asientoModel.id, {
        include: [{ model: LineaAsientoModel, as: 'lineas' }],
        transaction: t,
      });
      return this.#toEntity(full);
    });
  }

  async buscarPorId(id) {
    const model = await AsientoContableModel.findByPk(id, {
      include: [{ model: LineaAsientoModel, as: 'lineas' }],
    });
    return model ? this.#toEntity(model) : null;
  }

  async listar(filtros = {}) {
    const where = {};
    if (filtros.periodo) where.periodo = filtros.periodo;
    if (filtros.estado) where.estado = filtros.estado;

    const rows = await AsientoContableModel.findAll({
      where,
      include: [{ model: LineaAsientoModel, as: 'lineas' }],
      order: [['fecha', 'DESC'], ['id', 'DESC']],
    });
    return rows.map((r) => this.#toEntity(r));
  }

  async obtenerMovimientosPorCuenta(cuentaId) {
    const rows = await LineaAsientoModel.findAll({
      where: { cuentaId },
      include: [
        {
          model: AsientoContableModel,
          as: 'asiento',
          where: { estado: 'confirmado' },
          attributes: ['id', 'fecha', 'concepto', 'periodo'],
        },
      ],
      order: [[{ model: AsientoContableModel, as: 'asiento' }, 'fecha', 'ASC'],
      [{ model: AsientoContableModel, as: 'asiento' }, 'id', 'ASC']],
    });

    return rows.map((r) => ({
      asientoId: r.asientoId,
      fecha: r.asiento.fecha,
      concepto: r.asiento.concepto,
      periodo: r.asiento.periodo,
      debe: parseFloat(r.debe) || 0,
      haber: parseFloat(r.haber) || 0,
    }));
  }

  async obtenerSaldosPorCuenta({ periodo } = {}) {
    const asientoWhere = { estado: 'confirmado' };
    if (periodo) asientoWhere.periodo = periodo;

    const rows = await LineaAsientoModel.findAll({
      attributes: [
        'cuentaId',
        [sequelize.fn('SUM', sequelize.col('LineaAsiento.debe')), 'sumaDebe'],
        [sequelize.fn('SUM', sequelize.col('LineaAsiento.haber')), 'sumaHaber'],
      ],
      include: [
        {
          model: AsientoContableModel,
          as: 'asiento',
          where: asientoWhere,
          attributes: [],
        },
      ],
      group: ['LineaAsiento.cuenta_id'],
      raw: true,
    });

    return rows.map((r) => ({
      cuentaId: r.cuentaId,
      sumaDebe: parseFloat(r.sumaDebe) || 0,
      sumaHaber: parseFloat(r.sumaHaber) || 0,
    }));
  }
}
