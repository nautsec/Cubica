export class ObtenerProducto {
  constructor(productoRepo, movimientoRepo) {
    this.productoRepo = productoRepo;
    this.movimientoRepo = movimientoRepo;
  }

  async ejecutar(id) {
    const producto = await this.productoRepo.buscarPorId(Number(id));
    if (!producto) throw new Error('Producto no encontrado.');

    const movimientos = await this.movimientoRepo.listarPorProducto(producto.id);

    return { producto, movimientos };
  }
}
