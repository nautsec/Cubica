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

    // Extraer RUT y DV del cliente (formato esperado: "XX.XXX.XXX-X")
    let rutReceptor = null;
    let dvReceptor = null;
    if (cliente.rut) {
      const cleanRut = cliente.rut.replace(/\./g, ''); // Remover puntos
      const parts = cleanRut.split('-');
      if (parts.length === 2) {
        rutReceptor = parts[0];
        dvReceptor = parts[1];
      }
    }

    const factura = new Factura({
      clienteId: dto.clienteId,
      clienteNombre: dto.clienteNombre,
      items: dto.items,
      fechaVencimiento: dto.fechaVencimiento,
      rutReceptor,
      dvReceptor,
    });

    // Validar reglas DTE del SII
    DteValidator.validar(factura, empresa);

    return this.repo.guardar(factura);
  }
}
