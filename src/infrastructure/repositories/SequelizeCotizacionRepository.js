import sequelize from '../database/connection.js';
import { ICotizacionRepository } from '../../domain/clientes/ICotizacionRepository.js';
import { Cotizacion } from '../../domain/clientes/Cotizacion.js';
import { LineaCotizacion } from '../../domain/clientes/LineaCotizacion.js';
import CotizacionModel from '../database/models/CotizacionModel.js';
import LineaCotizacionModel from '../database/models/LineaCotizacionModel.js';
import ConfiguracionModel from '../database/models/ConfiguracionModel.js';

export class SequelizeCotizacionRepository extends ICotizacionRepository {
  #toEntity(model, lineas = []) {
    const data = model.toJSON();
    return new Cotizacion({
      ...data,
      lineas: lineas.map((l) => new LineaCotizacion(l instanceof LineaCotizacionModel ? l.toJSON() : l)),
    });
  }

  async guardar(cotizacion) {
    const transaction = await sequelize.transaction();
    try {
      let modelo;
      if (cotizacion.id) {
        await CotizacionModel.update(
          {
            oportunidadId: cotizacion.oportunidadId,
            fechaVencimiento: cotizacion.fechaVencimiento,
            estado: cotizacion.estado,
            subtotal: cotizacion.subtotal,
            iva: cotizacion.iva,
            total: cotizacion.total,
            notas: cotizacion.notas,
          },
          { where: { id: cotizacion.id }, transaction }
        );
        modelo = await CotizacionModel.findByPk(cotizacion.id, { transaction });

        // Reemplazar líneas
        await LineaCotizacionModel.destroy({ where: { cotizacionId: cotizacion.id }, transaction });
      } else {
        modelo = await CotizacionModel.create(
          {
            numero: cotizacion.numero,
            clienteId: cotizacion.clienteId,
            oportunidadId: cotizacion.oportunidadId,
            fecha: cotizacion.fecha,
            fechaVencimiento: cotizacion.fechaVencimiento,
            estado: cotizacion.estado,
            subtotal: cotizacion.subtotal,
            iva: cotizacion.iva,
            total: cotizacion.total,
            notas: cotizacion.notas,
          },
          { transaction }
        );
      }

      const lineasCreadas = await LineaCotizacionModel.bulkCreate(
        cotizacion.lineas.map((l) => ({
          cotizacionId: modelo.id,
          descripcion: l.descripcion,
          cantidad: l.cantidad,
          precioUnitario: l.precioUnitario,
          descuento: l.descuento,
          subtotalLinea: l.subtotalLinea,
        })),
        { transaction }
      );

      await transaction.commit();
      return this.#toEntity(modelo, lineasCreadas);
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  }

  async buscarPorId(id) {
    const modelo = await CotizacionModel.findByPk(id);
    if (!modelo) return null;
    const lineas = await LineaCotizacionModel.findAll({ where: { cotizacionId: id } });
    return this.#toEntity(modelo, lineas);
  }

  async listar(filtros = {}) {
    const where = {};
    if (filtros.clienteId) where.clienteId = filtros.clienteId;
    if (filtros.estado) where.estado = filtros.estado;
    const rows = await CotizacionModel.findAll({ where, order: [['createdAt', 'DESC']] });
    return rows.map((r) => this.#toEntity(r));
  }

  async siguienteNumero() {
    // Intentar leer prefijo desde tabla configuraciones
    let prefijo = 'COT';
    try {
      const conf = await ConfiguracionModel.findOne({ where: { clave: 'prefijo_cotizacion' } });
      if (conf) prefijo = conf.valor;
    } catch (_) { /* usar prefijo por defecto */ }

    const ultimo = await CotizacionModel.findOne({ order: [['id', 'DESC']] });
    const siguiente = ultimo ? ultimo.id + 1 : 1;
    return `${prefijo}-${String(siguiente).padStart(5, '0')}`;
  }
}
