export class ObtenerProveedor {
  /** @param {import('../../domain/gastos/IProveedorRepository.js').IProveedorRepository} proveedorRepo */
  constructor(proveedorRepo) {
    this.proveedorRepo = proveedorRepo;
  }

  async ejecutar(id) {
    const proveedor = await this.proveedorRepo.buscarPorId(id);
    if (!proveedor) throw new Error(`Proveedor con id ${id} no encontrado`);
    return proveedor;
  }
}
