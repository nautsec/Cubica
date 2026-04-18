import { OrdenCompra } from '../../domain/gastos/OrdenCompra.js';

export class CrearOrdenCompra {
  /**
   * @param {import('../../domain/gastos/IOrdenCompraRepository.js').IOrdenCompraRepository} ordenRepo
   * @param {import('../../domain/gastos/IProveedorRepository.js').IProveedorRepository} proveedorRepo
   */
  constructor(ordenRepo, proveedorRepo) {
    this.ordenRepo = ordenRepo;
    this.proveedorRepo = proveedorRepo;
  }

  async ejecutar(datos) {
    const proveedor = await this.proveedorRepo.buscarPorId(datos.proveedorId);
    if (!proveedor) throw new Error(`Proveedor con id ${datos.proveedorId} no encontrado`);
    if (!proveedor.activo) throw new Error(`El proveedor ${proveedor.razonSocial} está inactivo`);

    if (!datos.lineas || datos.lineas.length === 0) {
      throw new Error('La orden de compra debe tener al menos una línea');
    }

    const orden = new OrdenCompra(datos);
    return this.ordenRepo.guardar(orden);
  }
}
