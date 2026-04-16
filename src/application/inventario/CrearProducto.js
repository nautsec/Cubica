import { Producto } from '../../domain/inventario/Producto.js';

export class CrearProducto {
  constructor(productoRepo) {
    this.productoRepo = productoRepo;
  }

  async ejecutar({ nombre, descripcion, unidad, categoria, precioCompra, precioVenta, stockInicial, stockMinimo }) {
    const producto = new Producto({
      nombre,
      descripcion,
      unidad: unidad || 'unidad',
      categoria,
      precioCompra: Number(precioCompra ?? 0),
      precioVenta: Number(precioVenta ?? 0),
      stockActual: Number(stockInicial ?? 0),
      stockMinimo: Number(stockMinimo ?? 0),
      activo: true,
    });

    return this.productoRepo.guardar(producto);
  }
}
