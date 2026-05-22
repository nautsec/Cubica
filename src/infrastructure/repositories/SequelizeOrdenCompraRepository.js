import sequelize from '../database/connection.js';
import { IOrdenCompraRepository } from '../../domain/gastos/IOrdenCompraRepository.js';
import { OrdenCompra } from '../../domain/gastos/OrdenCompra.js';
import { LineaOrdenCompra } from '../../domain/gastos/LineaOrdenCompra.js';
import OrdenCompraModel from '../database/models/OrdenCompraModel.js';
import LineaOrdenCompraModel from '../database/models/LineaOrdenCompraModel.js';
import ProveedorModel from '../database/models/ProveedorModel.js';

export class SequelizeOrdenCompraRepository extends IOrdenCompraRepository {
  #toEntity(model) {
    const data = model.toJSON();
    const lineas = (data.lineas ?? []).map((l) => new LineaOrdenCompra(l));
    return new OrdenCompra({ ...data, lineas });
  }

  async guardar(orden, { transaction: existingTransaction } = {}) {
    const executeWork = async (t) => {
      let modelOrden;
      if (orden.id) {
        await OrdenCompraModel.update(
          {
            proveedorId: orden.proveedorId,
            fechaEmision: orden.fechaEmision,
            fechaEntregaEsperada: orden.fechaEntregaEsperada,
            estado: orden.estado,
            descripcion: orden.descripcion,
            proyectoId: orden.proyectoId,
            notas: orden.notas,
          },
          { where: { id: orden.id }, transaction: t },
        );
        // Reemplazar líneas completamente
        await LineaOrdenCompraModel.destroy({ where: { ordenCompraId: orden.id }, transaction: t });
        modelOrden = await OrdenCompraModel.findByPk(orden.id, { transaction: t });
      } else {
        const numero = await this.siguienteNumero(t);
        modelOrden = await OrdenCompraModel.create(
          {
            numero,
            proveedorId: orden.proveedorId,
            fechaEmision: orden.fechaEmision,
            fechaEntregaEsperada: orden.fechaEntregaEsperada,
            estado: orden.estado,
            descripcion: orden.descripcion,
            proyectoId: orden.proyectoId,
            notas: orden.notas,
          },
          { transaction: t },
        );
      }

      if (orden.lineas && orden.lineas.length > 0) {
        await LineaOrdenCompraModel.bulkCreate(
          orden.lineas.map((l) => ({
            ordenCompraId: modelOrden.id,
            descripcion: l.descripcion,
            cantidad: l.cantidad,
            precioUnitario: l.precioUnitario,
            productoId: l.productoId ?? null,
          })),
          { transaction: t },
        );
      }

      return this.buscarPorId(modelOrden.id);
    };

    if (existingTransaction) {
      return executeWork(existingTransaction);
    }
    return sequelize.transaction(executeWork);
  }

  async buscarPorId(id) {
    const model = await OrdenCompraModel.findByPk(id, {
      include: [
        { model: LineaOrdenCompraModel, as: 'lineas' },
        { model: ProveedorModel, as: 'proveedor' },
      ],
    });
    return model ? this.#toEntity(model) : null;
  }

  async listar(filtros = {}) {
    const where = {};
    if (filtros.estado) where.estado = filtros.estado;
    if (filtros.proveedorId) where.proveedorId = filtros.proveedorId;
    if (filtros.proyectoId) where.proyectoId = filtros.proyectoId;

    // Filtro por Mes y Año (basado en fechaEmision)
    if (filtros.mes && filtros.anio) {
      const { Op } = (await import('sequelize')).default;
      const mes = parseInt(filtros.mes);
      const anio = parseInt(filtros.anio);
      const startDate = new Date(anio, mes - 1, 1);
      const endDate = new Date(anio, mes, 0, 23, 59, 59);
      where.fechaEmision = { [Op.between]: [startDate, endDate] };
    }

    const rows = await OrdenCompraModel.findAll({
      where,
      include: [
        { model: LineaOrdenCompraModel, as: 'lineas' },
        { model: ProveedorModel, as: 'proveedor' },
      ],
      order: [['fecha_emision', 'DESC'], ['id', 'DESC']],
    });
    return rows.map((r) => this.#toEntity(r));
  }

  async eliminar(id, { transaction } = {}) {
    await OrdenCompraModel.destroy({ where: { id }, transaction });
  }

  async siguienteNumero(transaction) {
    const max = await OrdenCompraModel.max('numero', { transaction });
    return (max ?? 0) + 1;
  }
}
