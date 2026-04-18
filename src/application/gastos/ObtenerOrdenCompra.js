export class ObtenerOrdenCompra {
  /** @param {import('../../domain/gastos/IOrdenCompraRepository.js').IOrdenCompraRepository} ordenRepo */
  constructor(ordenRepo) {
    this.ordenRepo = ordenRepo;
  }

  async ejecutar(id) {
    const orden = await this.ordenRepo.buscarPorId(id);
    if (!orden) throw new Error(`Orden de compra con id ${id} no encontrada`);
    return orden;
  }
}
