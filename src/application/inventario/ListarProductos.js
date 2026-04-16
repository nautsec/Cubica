export class ListarProductos {
  constructor(productoRepo) {
    this.productoRepo = productoRepo;
  }

  async ejecutar(filtros = {}) {
    return this.productoRepo.listar(filtros);
  }
}
