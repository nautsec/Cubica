export class ListarProveedores {
  /** @param {import('../../domain/gastos/IProveedorRepository.js').IProveedorRepository} proveedorRepo */
  constructor(proveedorRepo) {
    this.proveedorRepo = proveedorRepo;
  }

  async ejecutar(filtros = {}) {
    return this.proveedorRepo.listar(filtros);
  }
}
