import { Producto } from '../../domain/inventario/Producto.js';
import { MovimientoStock } from '../../domain/inventario/MovimientoStock.js';

export class CrearProducto {
  /**
   * @param {import('../../domain/inventario/IProductoRepository.js').IProductoRepository} productoRepo
   * @param {import('../../domain/inventario/IMovimientoRepository.js').IMovimientoRepository} [movimientoRepo]
   */
  constructor(productoRepo, movimientoRepo = null) {
    this.productoRepo = productoRepo;
    this.movimientoRepo = movimientoRepo;
  }

  async ejecutar({ nombre, descripcion, unidad, categoria, precioCompra, precioVenta, stockInicial, stockMinimo }) {
    const stockInicialNum = Number(stockInicial ?? 0);

    const producto = new Producto({
      nombre,
      descripcion,
      unidad: unidad || 'unidad',
      categoria,
      precioCompra: Number(precioCompra ?? 0),
      precioVenta: Number(precioVenta ?? 0),
      stockActual: stockInicialNum,
      stockMinimo: Number(stockMinimo ?? 0),
      activo: true,
    });

    const productoGuardado = await this.productoRepo.guardar(producto);

    // Registrar movimiento de ajuste si hay stock inicial (trazabilidad)
    if (stockInicialNum > 0 && this.movimientoRepo) {
      const movimiento = new MovimientoStock({
        productoId: productoGuardado.id,
        tipo: 'ajuste',
        cantidad: stockInicialNum,
        stockAnterior: 0,
        stockResultante: stockInicialNum,
        motivo: 'stock_inicial',
        referencia: `Alta de producto ${productoGuardado.codigo}`,
      });
      await this.movimientoRepo.guardar(movimiento);
    }

    return productoGuardado;
  }
}
