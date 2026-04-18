/**
 * Entidad de dominio: Boleta Electrónica
 * DTE tipo 39 — SII Chile
 *
 * Diferencias clave respecto a la Factura (tipo 33):
 *   - Los precios de los ítems incluyen IVA (monto bruto al consumidor).
 *   - El RUT del receptor NO es obligatorio (consumidor final).
 *   - No tiene fecha de vencimiento; la boleta es de pago al contado.
 *   - Estado inicial: 'pagado' (cobro inmediato en punto de venta).
 *   - Estado final posible: 'anulado'.
 *
 * No depende de ninguna capa de infraestructura.
 */
export class Boleta {
  constructor({
    id,
    numero,
    clienteId,
    clienteNombre,
    items,
    estado,
    fechaEmision,
    notas,
    tipoDte,
    folioDte,
    rutReceptor,
    dvReceptor,
    fechaConsultaDte,
    sfTrackId,
  }) {
    this.id = id ?? null;
    this.numero = numero ?? null;
    this.clienteId = clienteId ?? null;                        // Opcional — "Consumidor Final"
    this.clienteNombre = clienteNombre?.trim() || 'Consumidor Final';
    this.items = items ?? [];
    this.estado = estado ?? 'pagado';                          // Boleta = pago al contado
    this.fechaEmision = fechaEmision ?? new Date().toISOString().slice(0, 10);
    this.fechaVencimiento = this.fechaEmision;                 // Sin crédito
    this.notas = notas ?? null;

    // Campos DTE SII Chile
    this.tipoDte = 39;                                         // Siempre 39 para boleta
    this.folioDte = folioDte ?? null;
    this.rutReceptor = rutReceptor ?? null;
    this.dvReceptor = dvReceptor ?? null;
    this.fechaConsultaDte = fechaConsultaDte ?? null;
    this.sfTrackId = sfTrackId ?? null;
  }

  /**
   * Total CON IVA incluido (el monto que paga el consumidor).
   * Los ítems de la boleta ya traen precio bruto (con IVA).
   * @returns {number}
   */
  calcularTotal() {
    return this.items.reduce(
      (sum, item) => sum + item.cantidad * item.precioUnitario,
      0,
    );
  }

  /**
   * IVA recargado (extraído del total bruto según norma SII).
   * IVA = Total × 19 / 119
   * @returns {number}
   */
  calcularIva() {
    return Math.round((this.calcularTotal() * 19) / 119);
  }

  /**
   * Monto neto (antes de IVA) = Total − IVA.
   * @returns {number}
   */
  calcularNeto() {
    return this.calcularTotal() - this.calcularIva();
  }

  /** Alias para compatibilidad con la interfaz de Factura en vistas compartidas. */
  calcularSubtotal() {
    return this.calcularNeto();
  }

  /** @returns {string} Nombre legible del tipo DTE */
  get tipoDteNombre() {
    return 'Boleta Electrónica';
  }

  /** @throws {Error} Si la boleta ya está anulada */
  anular() {
    if (this.estado === 'anulado') {
      throw new Error('La boleta ya se encuentra anulada.');
    }
    this.estado = 'anulado';
  }
}
