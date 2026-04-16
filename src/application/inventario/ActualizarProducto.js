import { Producto } from '../../domain/inventario/Producto.js';

export class ActualizarProducto {
  constructor(productoRepo) {
    this.productoRepo = productoRepo;
  }

  async ejecutar(id, datos) {
    const producto = await this.productoRepo.buscarPorId(Number(id));
    if (!producto) throw new Error('Producto no encontrado.');

    // Verificar unicidad de código si cambia
    if (datos.codigo && datos.codigo !== producto.codigo) {
      const existente = await this.productoRepo.buscarPorCodigo(datos.codigo);
      if (existente) throw new Error(`Ya existe un producto con el código "${datos.codigo}".`);
    }

    const actualizado = new Producto({
      ...producto,
      ...datos,
      id: producto.id,
      precioCompra: Math.round(Number(datos.precioCompra ?? producto.precioCompra)),
      precioVenta: Math.round(Number(datos.precioVenta ?? producto.precioVenta)),
      stockMinimo: Number(datos.stockMinimo ?? producto.stockMinimo),
    });

    return this.productoRepo.guardar(actualizado);
  }
}
