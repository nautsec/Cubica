import { Factura } from '../../domain/facturacion/Factura.js';

/**
 * Caso de uso: actualizar una factura existente.
 * Solo se permite editar facturas en estado "pendiente".
 */
export class ActualizarFactura {
  /**
   * @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} repo
   * @param {import('../../domain/clientes/IClienteRepository.js').IClienteRepository} clienteRepo
   */
  constructor(repo, clienteRepo) {
    this.repo = repo;
    this.clienteRepo = clienteRepo;
  }

  /**
   * @param {string|number} id
   * @param {{
   *   clienteId: number,
   *   clienteNombre: string,
   *   fechaEmision: string,
   *   fechaVencimiento: string,
   *   items: Array<{descripcion:string, cantidad:number, precioUnitario:number}>,
   *   notas?: string
   * }} dto
   * @returns {Promise<Factura>}
   */
  async ejecutar(id, dto) {
    const factura = await this.repo.buscarPorId(id);
    if (!factura) throw new Error(`Factura con ID ${id} no encontrada.`);
    if (factura.estado !== 'pendiente') {
      throw new Error(`Solo se pueden editar facturas en estado pendiente. Estado actual: ${factura.estado}.`);
    }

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
      if (!item.descripcion?.trim()) throw new Error('Cada concepto debe tener una descripción.');
      if (Number(item.cantidad) <= 0) throw new Error('La cantidad de cada concepto debe ser mayor a 0.');
      if (Number(item.precioUnitario) < 0) throw new Error('El precio unitario no puede ser negativo.');
    }

    const itemsNormalizados = dto.items.map((i) => ({
      descripcion: String(i.descripcion).trim(),
      cantidad: Number(i.cantidad),
      precioUnitario: Number(i.precioUnitario),
    }));

    const actualizada = await this.repo.actualizar(id, {
      clienteId: Number(dto.clienteId),
      clienteNombre: String(dto.clienteNombre).trim(),
      fechaEmision: dto.fechaEmision,
      fechaVencimiento: dto.fechaVencimiento,
      items: itemsNormalizados,
      notas: dto.notas?.trim() || null,
    });

    return actualizada;
  }
}
