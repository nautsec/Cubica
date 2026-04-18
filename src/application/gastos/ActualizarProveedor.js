import { Proveedor } from '../../domain/gastos/Proveedor.js';

export class ActualizarProveedor {
  /** @param {import('../../domain/gastos/IProveedorRepository.js').IProveedorRepository} proveedorRepo */
  constructor(proveedorRepo) {
    this.proveedorRepo = proveedorRepo;
  }

  async ejecutar(id, datos) {
    const existente = await this.proveedorRepo.buscarPorId(id);
    if (!existente) throw new Error(`Proveedor con id ${id} no encontrado`);

    const actualizado = new Proveedor({ ...existente, ...datos, id });
    return this.proveedorRepo.guardar(actualizado);
  }
}
