import { Factura } from '../../domain/facturacion/Factura.js';

export class CrearFactura {
  /**
   * @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} repo
   * @param {import('../../domain/clientes/IClienteRepository.js').IClienteRepository} clienteRepo
   */
  constructor(repo, clienteRepo) {
    this.repo = repo;
    this.clienteRepo = clienteRepo;
  }

  /**
   * @param {{ clienteId: number, clienteNombre: string,
   *           items: Array<{descripcion:string, cantidad:number, precioUnitario:number}>,
   *           fechaVencimiento: Date }} dto
   */
  async ejecutar(dto) {
    // Validaciones de negocio
    if (!dto.clienteId || !dto.clienteNombre?.trim()) {
      throw new Error('El cliente es obligatorio.');
    }

    // Validar que el cliente exista y esté activo
    const cliente = await this.clienteRepo.buscarPorId(dto.clienteId);
    if (!cliente) {
      throw new Error(`Cliente con ID ${dto.clienteId} no encontrado.`);
    }
    if (cliente.estado !== 'activo') {
      throw new Error('El cliente seleccionado está inactivo y no puede usarse en facturas.');
    }

    if (!dto.fechaVencimiento) {
      throw new Error('La fecha de vencimiento es obligatoria.');
    }

    if (!Array.isArray(dto.items) || dto.items.length === 0) {
      throw new Error('Debe incluir al menos un concepto.');
    }

    for (const item of dto.items) {
      if (!item.descripcion?.trim()) {
        throw new Error('Cada concepto debe tener una descripción.');
      }
      if (Number(item.cantidad) <= 0) {
        throw new Error('La cantidad de cada concepto debe ser mayor a 0.');
      }
      if (Number(item.precioUnitario) < 0) {
        throw new Error('El precio unitario no puede ser negativo.');
      }
    }

    const factura = new Factura({
      clienteId: dto.clienteId,
      clienteNombre: dto.clienteNombre,
      items: dto.items,
      fechaVencimiento: dto.fechaVencimiento,
    });
    return this.repo.guardar(factura);
  }
}
