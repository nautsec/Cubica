import { Factura } from '../../domain/facturacion/Factura.js';
import { DteValidator } from '../../infrastructure/services/DteValidator.js';

export class CrearFactura {
  /**
   * @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} repo
   * @param {import('../../domain/clientes/IClienteRepository.js').IClienteRepository} clienteRepo
   * @param {import('../../domain/admin/IEmpresaRepository.js').IEmpresaRepository} empresaRepo
   */
  constructor(repo, clienteRepo, empresaRepo) {
    this.repo = repo;
    this.clienteRepo = clienteRepo;
    this.empresaRepo = empresaRepo;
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
      throw new Error('El cliente seleccionado está inactivo and no puede usarse en facturas.');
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

    // Obtener datos de la empresa para validación DTE
    const empresa = await this.empresaRepo.obtener();
    if (!empresa) {
      throw new Error('No se han configurado los datos de la empresa.');
    }

    const rutLimpio = cliente.rut.replace(/\./g, '').replace(/-/g, '').toUpperCase();
    const rutReceptor = rutLimpio.slice(0, -1);
    const dvReceptor = rutLimpio.slice(-1);

    const itemsNormalizados = dto.items.map((i) => ({
      productoId: i.productoId ? Number(i.productoId) : null,
      descripcion: String(i.descripcion).trim(),
      cantidad: Number(i.cantidad),
      precioUnitario: Number(i.precioUnitario),
    }));

    const factura = new Factura({
      clienteId: dto.clienteId,
      clienteNombre: dto.clienteNombre,
      items: itemsNormalizados,
      fechaVencimiento: dto.fechaVencimiento,
      rutReceptor,
      dvReceptor,
      clienteDireccion: cliente.direccion,
      clienteComuna: cliente.comuna,
      clienteCiudad: cliente.region, // Usamos region como ciudad si no hay campo ciudad específico
      clienteGiro: cliente.giro,
    });
    
    // Validar reglas DTE del SII
    DteValidator.validar(factura, empresa);

    const guardada = await this.repo.guardar(factura);

    // Notificar otros módulos
    try {
      const { eventBus } = await import('../../infrastructure/events/EventBus.js');
      await eventBus.publish('FACTURA_EMITIDA', guardada);
    } catch (e) {
      console.warn('[Facturación] Error publicando FACTURA_EMITIDA:', e.message);
    }

    return guardada;
  }
}
