export class CambiarEstadoOrdenCompra {
  /** @param {import('../../domain/gastos/IOrdenCompraRepository.js').IOrdenCompraRepository} ordenRepo */
  constructor(ordenRepo) {
    this.ordenRepo = ordenRepo;
  }

  async ejecutar(id, nuevoEstado) {
    const orden = await this.ordenRepo.buscarPorId(id);
    if (!orden) throw new Error(`Orden de compra con id ${id} no encontrada`);

    orden.cambiarEstado(nuevoEstado); // valida la transición en el dominio
    return this.ordenRepo.guardar(orden);
  }
}
