/**
 * ConvertirCotizacionAFactura.js
 * Crea un borrador de factura a partir de una cotización aceptada.
 * Comunicación inter-agente: @Clientes → @Facturación
 */
import { Factura } from '../../domain/facturacion/Factura.js';

export class ConvertirCotizacionAFactura {
  /**
   * @param {import('../../domain/clientes/ICotizacionRepository.js').ICotizacionRepository} cotizacionRepo
   * @param {import('../../domain/clientes/IClienteRepository.js').IClienteRepository} clienteRepo
   * @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} facturaRepo
   */
  constructor(cotizacionRepo, clienteRepo, facturaRepo) {
    this.cotizacionRepo = cotizacionRepo;
    this.clienteRepo = clienteRepo;
    this.facturaRepo = facturaRepo;
  }

  /** @param {string|number} cotizacionId */
  async ejecutar(cotizacionId) {
    const cotizacion = await this.cotizacionRepo.buscarPorId(cotizacionId);
    if (!cotizacion) throw new Error('Cotización no encontrada.');
    if (!cotizacion.puedeConvertirseAFactura()) {
      throw new Error('Solo las cotizaciones en estado "aceptada" pueden convertirse en factura.');
    }

    const cliente = await this.clienteRepo.buscarPorId(cotizacion.clienteId);
    if (!cliente) throw new Error('Cliente de la cotización no encontrado.');

    // Mapear líneas de cotización al formato JSONB de FacturaModel
    const items = cotizacion.lineas.map((l) => ({
      descripcion: l.descripcion,
      cantidad: l.cantidad,
      precioUnitario: l.precioUnitario,
      descuento: l.descuento,
      subtotal: l.subtotalLinea,
    }));

    const hoy = new Date();
    const fechaVencimiento = new Date(hoy);
    fechaVencimiento.setDate(fechaVencimiento.getDate() + 30);

    const factura = new Factura({
      clienteId: cliente.id,
      clienteNombre: cliente.nombre,
      items,
      estado: 'pendiente',
      fechaEmision: hoy.toISOString().slice(0, 10),
      fechaVencimiento: fechaVencimiento.toISOString().slice(0, 10),
      tipoDte: 33,
      notas: `Generada desde cotización ${cotizacion.numero}`,
    });

    const facturaGuardada = await this.facturaRepo.guardar(factura);

    // Marcar la cotización como convertida para evitar duplicados
    cotizacion.cambiarEstado('convertida');
    await this.cotizacionRepo.guardar(cotizacion);

    return facturaGuardada;
  }
}
