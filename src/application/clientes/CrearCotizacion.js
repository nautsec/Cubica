import { Cotizacion } from '../../domain/clientes/Cotizacion.js';
import { LineaCotizacion } from '../../domain/clientes/LineaCotizacion.js';

export class CrearCotizacion {
  /**
   * @param {import('../../domain/clientes/ICotizacionRepository.js').ICotizacionRepository} repo
   * @param {import('../../domain/clientes/IClienteRepository.js').IClienteRepository} clienteRepo
   */
  constructor(repo, clienteRepo) {
    this.repo = repo;
    this.clienteRepo = clienteRepo;
  }

  async ejecutar(dto) {
    const cliente = await this.clienteRepo.buscarPorId(dto.clienteId);
    if (!cliente) throw new Error('Cliente no encontrado.');

    const numero = await this.repo.siguienteNumero();

    const lineas = (dto.lineas || []).map((l) => new LineaCotizacion({
      productoId: l.productoId || null,
      descripcion: l.descripcion,
      cantidad: l.cantidad,
      precioUnitario: l.precioUnitario,
      descuento: l.descuento ?? 0,
    }).recalcular());

    const cotizacion = new Cotizacion({
      numero,
      clienteId: dto.clienteId,
      oportunidadId: dto.oportunidadId || null,
      fecha: dto.fecha || new Date().toISOString().slice(0, 10),
      fechaVencimiento: dto.fechaVencimiento || null,
      estado: 'borrador',
      notas: dto.notas || null,
      lineas,
    });

    cotizacion.calcularTotales();
    return this.repo.guardar(cotizacion);
  }
}
