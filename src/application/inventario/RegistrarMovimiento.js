import { MovimientoStock } from '../../domain/inventario/MovimientoStock.js';
import sequelize from '../../infrastructure/database/connection.js';
import ProductoModel from '../../infrastructure/database/models/ProductoModel.js';

/**
 * Caso de uso: RegistrarMovimiento
 * Registra una entrada, salida o ajuste de stock dentro de una transacción.
 */
export class RegistrarMovimiento {
  constructor(productoRepo, movimientoRepo) {
    this.productoRepo = productoRepo;
    this.movimientoRepo = movimientoRepo;
  }

  async ejecutar({ productoId, tipo, cantidad, motivo, referencia, proyectoId, gastoId, facturaId }) {
    const cantidadNum = Number(cantidad);
    if (!['entrada', 'salida', 'ajuste'].includes(tipo)) throw new Error('Tipo de movimiento inválido.');
    if (tipo !== 'ajuste' && cantidadNum <= 0) throw new Error('La cantidad debe ser mayor a 0.');

    const producto = await this.productoRepo.buscarPorId(Number(productoId));
    if (!producto) throw new Error('Producto no encontrado.');

    await sequelize.transaction(async (t) => {
      const stockAnterior = producto.stockActual;
      let stockResultante;

      if (tipo === 'entrada') {
        stockResultante = stockAnterior + cantidadNum;
      } else if (tipo === 'salida') {
        stockResultante = stockAnterior - cantidadNum;
        if (stockResultante < 0) throw new Error('Stock insuficiente para registrar la salida.');
      } else {
        // ajuste: cantidad representa el nuevo stock absoluto
        stockResultante = cantidadNum;
      }

      // Actualizar stock en el modelo directamente dentro de la transacción
      await ProductoModel.update(
        { stockActual: stockResultante },
        { where: { id: producto.id }, transaction: t },
      );

      const movimiento = new MovimientoStock({
        productoId: producto.id,
        tipo,
        cantidad: tipo === 'ajuste' ? Math.abs(stockResultante - stockAnterior) : cantidadNum,
        stockAnterior,
        stockResultante,
        motivo,
        referencia,
        proyectoId: proyectoId ?? null,
        gastoId: gastoId ?? null,
        facturaId: facturaId ?? null,
      });

      await this.movimientoRepo.guardar(movimiento);
    });
  }
}
