/**
 * Entidad de dominio: Factura
 * No depende de ninguna capa de infraestructura.
 *
 * Tipos DTE SII Chile:
 *   33 = Factura electrónica
 *   39 = Boleta electrónica
 *   56 = Nota de débito
 *   61 = Nota de crédito
 */
export class Factura {
  constructor({
    id,
    numero,
    clienteId,
    clienteNombre,
    items,
    estado,
    fechaEmision,
    fechaVencimiento,
    // Campos DTE SII Chile
    tipoDte,
    folioDte,
    rutReceptor,
    dvReceptor,
    fechaConsultaDte,
    sfTrackId,
    notas,
  }) {
    this.id = id ?? null;
    this.numero = numero;
    this.clienteId = clienteId;
    this.clienteNombre = clienteNombre;
    this.items = items ?? [];
    this.estado = estado ?? 'pendiente'; // pendiente | pagado | vencido | anulado
    this.fechaEmision = fechaEmision ?? new Date().toISOString().slice(0, 10);
    this.fechaVencimiento = fechaVencimiento;
    this.notas = notas ?? null;

    // Campos DTE SII Chile
    this.tipoDte = tipoDte ?? 33;                // 33=Factura electrónica (default)
    this.folioDte = folioDte ?? null;            // Folio asignado por SimpleFactura/SII
    this.rutReceptor = rutReceptor ?? null;      // RUT del receptor (sin DV)
    this.dvReceptor = dvReceptor ?? null;        // DV del RUT receptor
    this.fechaConsultaDte = fechaConsultaDte ?? null;
    this.sfTrackId = sfTrackId ?? null;          // Track ID de SimpleFactura
  }

  /** @returns {number} */
  calcularSubtotal() {
    return this.items.reduce((sum, item) => sum + item.cantidad * item.precioUnitario, 0);
  }

  /** @param {number} tasaIva  Porcentaje (ej. 0.19 para Chile) */
  calcularIva(tasaIva = 0.19) {
    return this.calcularSubtotal() * tasaIva;
  }

  calcularTotal(tasaIva = 0.19) {
    return this.calcularSubtotal() + this.calcularIva(tasaIva);
  }

  /** @returns {boolean} */
  estaVencida() {
    return this.estado === 'pendiente' && new Date() > new Date(this.fechaVencimiento);
  }

  marcarComoPagada() {
    if (this.estado === 'anulado') throw new Error('No se puede pagar una factura anulada.');
    this.estado = 'pagado';
  }

  anular() {
    if (this.estado === 'pagado') throw new Error('No se puede anular una factura ya pagada.');
    this.estado = 'anulado';
  }

  /** Devuelve el nombre legible del tipo DTE */
  get tipoDteNombre() {
    const tipos = { 33: 'Factura Electrónica', 39: 'Boleta Electrónica', 56: 'Nota de Débito', 61: 'Nota de Crédito' };
    return tipos[this.tipoDte] ?? `DTE Tipo ${this.tipoDte}`;
  }
}
