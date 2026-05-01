import { CrearAsiento } from '../contabilidad/CrearAsiento.js';

/**
 * NOTA TÉCNICA — Acoplamiento inter-módulo
 * 
 * Este caso de uso importa directamente CrearAsiento del módulo de Contabilidad,
 * creando un acoplamiento funcional entre Facturación y Contabilidad.
 * 
 * ESTADO ACTUAL: Aceptable para v1.x
 * - Pros: Simple, directo, fácil de entender
 * - Cons: Dificulta testing (requiere 3 repos mockeados), reduce modularidad
 * 
 * MEJORA FUTURA (v2.0): Event-Driven Architecture
 * - CambiarEstadoFactura emite un evento de dominio: FacturaPagadaEvent
 * - Un event handler en Contabilidad escucha el evento y crea el asiento
 * - Beneficios: desacoplamiento, testing independiente, escalabilidad
 * 
 * Ver: AGENTS.md sección "Deuda Técnica" para más detalles.
 */

// Códigos del Plan de Cuentas SII Chile usados en el asiento de pago
const CODIGO_CAJA_BANCOS = '1-01-001';
const CODIGO_VENTAS_NETAS = '4-01';
const CODIGO_IVA_DEBITO = '2-01-002';

export class CambiarEstadoFactura {
  /**
   * @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} facturaRepo
   * @param {import('../../domain/contabilidad/ICuentaRepository.js').ICuentaRepository} cuentaRepo
   * @param {import('../../domain/contabilidad/IAsientoRepository.js').IAsientoRepository} asientoRepo
   */
  constructor(facturaRepo, cuentaRepo, asientoRepo) {
    this.facturaRepo = facturaRepo;
    this.cuentaRepo = cuentaRepo;
    this.asientoRepo = asientoRepo;
  }

  /**
   * @param {{ facturaId: number|string, accion: 'pagar' | 'anular' }} dto
   */
  async ejecutar({ facturaId, accion }) {
    const factura = await this.facturaRepo.buscarPorId(facturaId);
    if (!factura) throw new Error(`Factura con ID ${facturaId} no encontrada.`);

    if (accion === 'pagar') {
      factura.marcarComoPagada();
    } else if (accion === 'anular') {
      factura.anular();
    } else {
      throw new Error(`Acción no válida: ${accion}. Use 'pagar' o 'anular'.`);
    }

    // NOTA: el asiento se genera ANTES de persistir el estado de la factura.
    // Si falla la creación del asiento, la factura no queda en estado inconsistente.
    // Si falla el guardar de la factura después del asiento, el asiento queda huérfano
    // (menos crítico que una factura pagada sin respaldo contable).
    if (accion === 'pagar') {
      await this.#generarAsientoPago(factura);
    }

    await this.facturaRepo.guardar(factura);

    return factura;
  }

  async #generarAsientoPago(factura) {
    const [cuentaCaja, cuentaVentas, cuentaIva] = await Promise.all([
      this.cuentaRepo.buscarPorCodigo(CODIGO_CAJA_BANCOS),
      this.cuentaRepo.buscarPorCodigo(CODIGO_VENTAS_NETAS),
      this.cuentaRepo.buscarPorCodigo(CODIGO_IVA_DEBITO),
    ]);

    if (!cuentaCaja) throw new Error(`Cuenta "${CODIGO_CAJA_BANCOS}" (Caja y Bancos) no encontrada en el plan de cuentas.`);
    if (!cuentaVentas) throw new Error(`Cuenta "${CODIGO_VENTAS_NETAS}" (Ventas Netas Afectas) no encontrada en el plan de cuentas.`);
    if (!cuentaIva) throw new Error(`Cuenta "${CODIGO_IVA_DEBITO}" (IVA Débito Fiscal) no encontrada en el plan de cuentas.`);

    const neto = Math.round(factura.calcularSubtotal());
    const iva = Math.round(factura.calcularIva(0.19));
    const total = Math.round(factura.calcularTotal(0.19));

    const hoy = new Date();
    const fecha = hoy.toISOString().slice(0, 10);
    const periodo = hoy.toISOString().slice(0, 7); // YYYY-MM

    const crearAsiento = new CrearAsiento(this.asientoRepo, this.cuentaRepo);

    await crearAsiento.ejecutar({
      fecha,
      concepto: `Pago factura ${factura.numero} — ${factura.clienteNombre}`,
      periodo,
      lineas: [
        { cuentaId: cuentaCaja.id, debe: total, haber: 0 },
        { cuentaId: cuentaVentas.id, debe: 0, haber: neto },
        { cuentaId: cuentaIva.id, debe: 0, haber: iva },
      ],
      confirmar: true,
    });
  }
}
