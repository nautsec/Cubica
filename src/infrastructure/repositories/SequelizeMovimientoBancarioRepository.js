import { Op } from 'sequelize';
import MovimientoBancarioModel from '../database/models/MovimientoBancarioModel.js';
import { MovimientoBancario } from '../../domain/banco/MovimientoBancario.js';

const _toEntity = (m) => new MovimientoBancario({
  id: m.id,
  fecha: m.fecha,
  descripcion: m.descripcion,
  cargo: m.cargo,
  abono: m.abono,
  saldo: m.saldo,
  tipo: m.tipo,
  conciliado: m.conciliado,
  facturaId: m.facturaId,
  gastoId: m.gastoId,
  notas: m.notas,
  origen: m.origen,
  periodo: m.periodo,
  metodoConciliacion: m.metodoConciliacion,
  conciliadoPor: m.conciliadoPor,
  fechaConciliacion: m.fechaConciliacion,
});

export class SequelizeMovimientoBancarioRepository {
  async importarLote(movimientos) {
    let insertados = 0;
    let duplicados = 0;

    for (const mov of movimientos) {
      // Clave de deduplicación: fecha + tipo + monto
      const monto = mov.tipo === 'cargo' ? mov.cargo : mov.abono;
      const existe = await MovimientoBancarioModel.findOne({
        where: {
          fecha: mov.fecha,
          tipo: mov.tipo,
          descripcion: mov.descripcion,
          [mov.tipo === 'cargo' ? 'cargo' : 'abono']: monto,
        },
      });

      if (existe) {
        duplicados++;
        continue;
      }

      await MovimientoBancarioModel.create({
        fecha: mov.fecha,
        descripcion: mov.descripcion,
        cargo: mov.cargo,
        abono: mov.abono,
        saldo: mov.saldo,
        tipo: mov.tipo,
        conciliado: false,
        facturaId: null,
        gastoId: null,
        notas: null,
        origen: mov.origen,
        periodo: mov.periodo,
      });
      insertados++;
    }

    return { insertados, duplicados };
  }

  async listar({ periodo, tipo, conciliado, mes, anio } = {}) {
    const where = {};
    
    // Filtro por Mes y Año (convertir a AAAAMM)
    if (mes && anio) {
      const periodoStr = String(anio) + String(mes).padStart(2, '0');
      where.periodo = periodoStr;
    } else if (periodo) {
      where.periodo = periodo;
    }

    if (tipo) where.tipo = tipo;
    if (conciliado !== undefined) where.conciliado = conciliado;

    const rows = await MovimientoBancarioModel.findAll({
      where,
      order: [['fecha', 'DESC'], ['id', 'DESC']],
    });

    return rows.map(_toEntity);
  }

  async obtenerPorId(id) {
    const row = await MovimientoBancarioModel.findByPk(id);
    return row ? _toEntity(row) : null;
  }

  async conciliar(id, {
    facturaId,
    gastoId,
    notas,
    metodoConciliacion = 'manual',
    conciliadoPor = 'sistema',
    fechaConciliacion = new Date(),
  }) {
    await MovimientoBancarioModel.update(
      {
        conciliado: true,
        facturaId,
        gastoId,
        notas,
        metodoConciliacion,
        conciliadoPor,
        fechaConciliacion,
      },
      { where: { id } },
    );
  }

  async desconciliar(id) {
    await MovimientoBancarioModel.update(
      {
        conciliado: false,
        facturaId: null,
        gastoId: null,
        metodoConciliacion: null,
        conciliadoPor: null,
        fechaConciliacion: null,
      },
      { where: { id } },
    );
  }
}
