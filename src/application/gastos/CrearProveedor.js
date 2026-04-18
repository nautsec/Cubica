import { Proveedor } from '../../domain/gastos/Proveedor.js';

export class CrearProveedor {
  /** @param {import('../../domain/gastos/IProveedorRepository.js').IProveedorRepository} proveedorRepo */
  constructor(proveedorRepo) {
    this.proveedorRepo = proveedorRepo;
  }

  async ejecutar(datos) {
    if (!Proveedor.validarRut(datos.rut)) {
      throw new Error(`RUT inválido: ${datos.rut}`);
    }

    const existente = await this.proveedorRepo.buscarPorRut(datos.rut);
    if (existente) {
      throw new Error(`Ya existe un proveedor con RUT ${datos.rut}`);
    }

    const proveedor = new Proveedor(datos);
    return this.proveedorRepo.guardar(proveedor);
  }
}
