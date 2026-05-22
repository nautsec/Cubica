import { Op } from 'sequelize';
import { IBoletaRepository } from '../../domain/boletas/IBoletaRepository.js';
import { Boleta } from '../../domain/boletas/Boleta.js';
import FacturaModel from '../database/models/FacturaModel.js';
import ConfiguracionModel from '../database/models/ConfiguracionModel.js';
import sequelize from '../database/connection.js';

/**
 * Implementación de IBoletaRepository usando Sequelize + PostgreSQL.
 * Reutiliza la tabla `facturas` filtrando por tipo_dte = 39.
 */
export class SequelizeBoletaRepository extends IBoletaRepository {
  #TIPO_DTE = 39;

  /** Convierte un modelo ORM a la entidad de dominio Boleta */
  #toEntity(model) {
    return new Boleta(model.toJSON());
  }

  /**
   * Genera el siguiente número correlativo para boletas (prefijo + contador).
   * Usa transacción con lock para garantizar unicidad en concurrencia.
   * @returns {Promise<string>} Ej: "B-000001"
   */
  async #siguienteNumero() {
    return sequelize.transaction(async (t) => {
      const prefijoRow = await ConfiguracionModel.findByPk('boleta_prefijo', {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      const numeroRow = await ConfiguracionModel.findByPk('boleta_siguiente_numero', {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      const prefijo = prefijoRow?.valor ?? 'B';
      const siguiente = Number(numeroRow?.valor ?? 1);

      await ConfiguracionModel.update(
        { valor: String(siguiente + 1) },
        { where: { clave: 'boleta_siguiente_numero' }, transaction: t },
      );

      return `${prefijo}-${String(siguiente).padStart(6, '0')}`;
    });
  }

  /**
   * Guarda una boleta nueva (sin id) o actualiza una existente (con id).
   * @param {import('../../domain/boletas/Boleta.js').Boleta} boleta
   * @returns {Promise<import('../../domain/boletas/Boleta.js').Boleta>}
   */
  async guardar(boleta) {
    if (boleta.id) {
      const campos = {
        estado: boleta.estado,
        folioDte: boleta.folioDte,
        rutReceptor: boleta.rutReceptor,
        dvReceptor: boleta.dvReceptor,
        notas: boleta.notas,
      };
      const [, [updated]] = await FacturaModel.update(campos, {
        where: { id: boleta.id, tipoDte: this.#TIPO_DTE },
        returning: true,
      });
      return this.#toEntity(updated);
    }

    const numero = await this.#siguienteNumero();
    const created = await FacturaModel.create({
      numero,
      clienteId: boleta.clienteId ?? null,
      clienteNombre: boleta.clienteNombre,
      items: boleta.items,
      estado: boleta.estado,
      fechaEmision: boleta.fechaEmision,
      fechaVencimiento: boleta.fechaEmision,  // Sin crédito: vence el mismo día
      tipoDte: this.#TIPO_DTE,
      notas: boleta.notas,
      rutReceptor: boleta.rutReceptor ?? null,
      dvReceptor: boleta.dvReceptor ?? null,
      folioDte: boleta.folioDte ?? null,
    });
    return this.#toEntity(created);
  }

  /**
   * @param {string|number} id
   * @returns {Promise<import('../../domain/boletas/Boleta.js').Boleta|null>}
   */
  async buscarPorId(id) {
    const model = await FacturaModel.findOne({
      where: { id, tipoDte: this.#TIPO_DTE },
    });
    return model ? this.#toEntity(model) : null;
  }

  /**
   * @param {{ estado?: string }} [filtros]
   * @returns {Promise<import('../../domain/boletas/Boleta.js').Boleta[]>}
   */
  async listar(filtros = {}) {
    const where = { tipoDte: this.#TIPO_DTE };
    if (filtros.estado) where.estado = filtros.estado;

    // Filtro por Mes y Año
    if (filtros.mes && filtros.anio) {
      const mes = parseInt(filtros.mes);
      const anio = parseInt(filtros.anio);
      const startDate = new Date(anio, mes - 1, 1);
      const endDate = new Date(anio, mes, 0, 23, 59, 59);
      where.fechaEmision = { [Op.between]: [startDate, endDate] };
    }

    const rows = await FacturaModel.findAll({
      where,
      order: [['fecha_emision', 'DESC'], ['id', 'DESC']],
    });
    return rows.map((r) => this.#toEntity(r));
  }

  /**
   * @param {string|number} id
   * @param {{ estado: string }} datos
   * @returns {Promise<import('../../domain/boletas/Boleta.js').Boleta>}
   */
  async actualizarEstado(id, datos) {
    const [affectedCount, [updated]] = await FacturaModel.update(
      { estado: datos.estado },
      { where: { id, tipoDte: this.#TIPO_DTE }, returning: true },
    );
    if (affectedCount === 0) throw new Error(`Boleta con ID ${id} no encontrada.`);
    return this.#toEntity(updated);
  }
}
