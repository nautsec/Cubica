import { MovimientoStock } from '../../domain/inventario/MovimientoStock.js';
import { eventBus } from '../../infrastructure/events/EventBus.js';

/**
 * Caso de uso: RegistrarMovimiento
 * Registra una entrada, salida o ajuste de stock.
 * Nota: las operaciones sobre productoRepo y movimientoRepo no son atómicas
 * en v1.x. Para atomicidad completa se requiere Unit of Work (previsto en v2.0).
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
    await this.productoRepo.guardar(producto);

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

    // Emitir evento de actualización de stock
    await eventBus.publish('PRODUCTO_STOCK_ACTUALIZADO', producto);
  }
}
