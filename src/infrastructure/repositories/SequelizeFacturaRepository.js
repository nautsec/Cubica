import { IFacturaRepository } from '../../domain/facturacion/IFacturaRepository.js';
import { Factura } from '../../domain/facturacion/Factura.js';
import FacturaModel from '../database/models/FacturaModel.js';
import ConfiguracionModel from '../database/models/ConfiguracionModel.js';
import sequelize from '../database/connection.js';
import { Op } from 'sequelize';

export class SequelizeFacturaRepository extends IFacturaRepository {
  #toEntity(model) {
    return new Factura(model.toJSON());
  }

  /** @returns {Promise<number>} */
  async contarTotal() {
    return FacturaModel.count();
  }

  /** @param {string|number} clienteId @returns {Promise<number>} */
  async contarPorClienteId(clienteId) {
    return FacturaModel.count({ where: { clienteId } });
  }

  async guardar(factura) {
    if (factura.id) {
      // Extraer solo los campos mapeables al modelo para evitar pasar métodos
      // o propiedades de clase que Sequelize no reconoce
      const campos = {
        clienteId: factura.clienteId,
        clienteNombre: factura.clienteNombre,
        items: factura.items,
        estado: factura.estado,
        fechaEmision: factura.fechaEmision,
        fechaVencimiento: factura.fechaVencimiento,
        notas: factura.notas,
        tipoDte: factura.tipoDte,
        folioDte: factura.folioDte,
        rutReceptor: factura.rutReceptor,
        dvReceptor: factura.dvReceptor,
        clienteDireccion: factura.clienteDireccion,
        clienteComuna: factura.clienteComuna,
        clienteCiudad: factura.clienteCiudad,
        clienteGiro: factura.clienteGiro,
        documentoId: factura.documentoId,
      };
      const [, [updated]] = await FacturaModel.update(campos, {
        where: { id: factura.id },
        returning: true,
      });
      return this.#toEntity(updated);
    }

    // Crear nueva factura en transacción única para evitar condición de carrera
    return sequelize.transaction(async (t) => {
      const numero = await this.#siguienteNumeroConTransaccion(t);
      const created = await FacturaModel.create(
        { ...factura, numero },
        { transaction: t }
      );
      return this.#toEntity(created);
    });
  }

  /** Genera siguiente número dentro de transacción proporcionada */
  async #siguienteNumeroConTransaccion(t) {
    const prefijoRow = await ConfiguracionModel.findByPk('factura_prefijo', {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });
    const numeroRow = await ConfiguracionModel.findByPk('factura_siguiente_numero', {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    const prefijo = prefijoRow?.valor ?? 'F';
    const siguiente = Number(numeroRow?.valor ?? 1);

    await ConfiguracionModel.update(
      { valor: String(siguiente + 1) },
      { where: { clave: 'factura_siguiente_numero' }, transaction: t }
    );

    return `${prefijo}-${String(siguiente).padStart(6, '0')}`;
  }

  async buscarPorId(id) {
    const model = await FacturaModel.findByPk(id);
    return model ? this.#toEntity(model) : null;
  }

  async listar(filtros = {}) {
    const where = {};
    if (filtros.estado) where.estado = filtros.estado;
    if (filtros.estadoNot) where.estado = { [Op.ne]: filtros.estadoNot };
    if (filtros.clienteId) where.clienteId = filtros.clienteId;

    // Filtro por Mes y Año
    if (filtros.mes && filtros.anio) {
      const mes = parseInt(filtros.mes);
      const anio = parseInt(filtros.anio);
      const startDate = new Date(anio, mes - 1, 1);
      const endDate = new Date(anio, mes, 0, 23, 59, 59);
      where.fechaEmision = { [Op.between]: [startDate, endDate] };
    }

    if (filtros.fechaInicio && filtros.fechaFin) {
      where.fechaEmision = { [Op.between]: [filtros.fechaInicio, filtros.fechaFin] };
    } else if (filtros.fechaInicio) {
      where.fechaEmision = { [Op.gte]: filtros.fechaInicio };
    } else if (filtros.fechaFin) {
      where.fechaEmision = { [Op.lte]: filtros.fechaFin };
    }

    const rows = await FacturaModel.findAll({ 
      where, 
      order: [['fecha_emision', 'DESC'], ['id', 'DESC']] 
    });
    return rows.map((r) => this.#toEntity(r));
  }

  async eliminar(id) {
    await FacturaModel.destroy({ where: { id } });
  }

  async actualizar(id, datos) {
    const camposPermitidos = ['clienteId', 'clienteNombre', 'fechaEmision', 'fechaVencimiento', 'items', 'notas'];
    const payload = {};
    for (const campo of camposPermitidos) {
      if (Object.prototype.hasOwnProperty.call(datos, campo)) {
        payload[campo] = datos[campo];
      }
    }
    const [affectedCount, [updated]] = await FacturaModel.update(payload, {
      where: { id },
      returning: true,
    });
    if (affectedCount === 0) return null;
    return this.#toEntity(updated);
  }

  async actualizarFolio(id, folioDte) {
    const [affectedCount, [updated]] = await FacturaModel.update(
      { folioDte },
      { where: { id }, returning: true }
    );
    if (affectedCount === 0) return null;
    return this.#toEntity(updated);
  }

  async importarLote(facturas, { transaction } = {}) {
    let insertados = 0;
    let duplicados = 0;
    const creados = [];

    for (const factura of facturas) {
      const [model, created] = await FacturaModel.findOrCreate({
        where: {
          tipoDte: factura.tipoDte,
          folioDte: factura.folioDte,
        },
        defaults: {
          ...factura,
          items: JSON.stringify(factura.items || []), // Asegurar JSON string
        },
        transaction,
      });
      if (created) {
        insertados++;
        creados.push(this.#toEntity(model));
      } else {
        duplicados++;
      }
    }

    return { insertados, duplicados, creados };
  }
}
