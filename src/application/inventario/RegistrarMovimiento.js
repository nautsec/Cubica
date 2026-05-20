import { MovimientoStock } from '../../domain/inventario/MovimientoStock.js';
import { eventBus } from '../../infrastructure/events/EventBus.js';
import sequelize from '../../infrastructure/database/connection.js';

/**
 * Caso de uso: RegistrarMovimiento
 * Registra una entrada, salida o ajuste de stock de forma atómica.
 */
export class RegistrarMovimiento {
  constructor(productoRepo, movimientoRepo) {
    this.productoRepo = productoRepo;
    this.movimientoRepo = movimientoRepo;
  }

  async ejecutar({ productoId, tipo, cantidad, motivo, referencia, proyectoId, gastoId, facturaId }) {
    return sequelize.transaction(async (t) => {
      const cantidadNum = Number(cantidad);
      if (!['entrada', 'salida', 'ajuste'].includes(tipo)) throw new Error('Tipo de movimiento inválido.');
      if (tipo !== 'ajuste' && cantidadNum <= 0) throw new Error('La cantidad debe ser mayor a 0.');

      const producto = await this.productoRepo.buscarPorId(Number(productoId), t);
      if (!producto) throw new Error('Producto no encontrado.');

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

      // Actualizar la entidad en memoria y persistir vía repositorio
      producto.stockActual = stockResultante;
      const productoActualizado = await this.productoRepo.guardar(producto, t);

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

      const movimientoGuardado = await this.movimientoRepo.guardar(movimiento, t);

      // Notificar a otros módulos (Ambos eventos para compatibilidad EDA v2)
      await eventBus.publish('STOCK_ACTUALIZADO', {
        producto: productoActualizado,
        movimiento: movimientoGuardado
      });
      await eventBus.publish('PRODUCTO_STOCK_ACTUALIZADO', productoActualizado);

      return movimientoGuardado;
    });
  }
}
