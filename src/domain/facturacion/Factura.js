/**
 * Entidad de dominio: Factura
 * No depende de ninguna capa de infraestructura.
 *
 * Tipos DTE SII Chile:
 *   33 = Factura electrónica
 *   39 = Boleta electrónica
 *   56 = Nota de débito
 *   61 = Nota de crédito
 *
 * Estados DTE (QueryEstDte.jws SII):
 *   DOK = Documento recibido, datos coinciden
 *   DNK = Documento recibido, datos NO coinciden
 *   FAU = Documento no recibido por el SII
 *   FNA = Documento no autorizado
 *   FAN = Documento anulado
 *   EMP = Empresa no autorizada a emitir DTEs
 *   TMD = Existe Nota de Débito que modifica texto
 *   TMC = Existe Nota de Crédito que modifica texto
 *   MMD = Existe Nota de Débito que modifica montos
 *   MMC = Existe Nota de Crédito que modifica montos
 *   AND = Existe Nota de Débito que anula documento
 *   ANC = Existe Nota de Crédito que anula documento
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
    estadoDte,
    glosaEstadoDte,
    errCodeDte,
    fechaConsultaDte,
  }) {
    this.id = id ?? null;
    this.numero = numero;
    this.clienteId = clienteId;
    this.clienteNombre = clienteNombre;
    this.items = items ?? [];
    this.estado = estado ?? 'pendiente'; // pendiente | pagado | vencido | anulado
    this.fechaEmision = fechaEmision ?? new Date();
    this.fechaVencimiento = fechaVencimiento;

    // Campos DTE SII Chile
    this.tipoDte = tipoDte ?? 33;                // 33=Factura electrónica (default)
    this.folioDte = folioDte ?? null;            // Folio asignado por SII
    this.rutReceptor = rutReceptor ?? null;      // RUT del receptor (sin DV)
    this.dvReceptor = dvReceptor ?? null;        // DV del RUT receptor
    this.estadoDte = estadoDte ?? null;          // DOK | DNK | FAU | FNA | FAN | EMP | TMD | TMC | MMD | MMC | AND | ANC
    this.glosaEstadoDte = glosaEstadoDte ?? null;
    this.errCodeDte = errCodeDte ?? null;        // 0-15 según tabla SII
    this.fechaConsultaDte = fechaConsultaDte ?? null;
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

  /** Indica si el DTE fue aceptado correctamente por el SII */
  get dteAceptado() {
    return this.estadoDte === 'DOK';
  }

  /** Devuelve el nombre legible del tipo DTE */
  get tipoDteNombre() {
    const tipos = { 33: 'Factura Electrónica', 39: 'Boleta Electrónica', 56: 'Nota de Débito', 61: 'Nota de Crédito' };
    return tipos[this.tipoDte] ?? `DTE Tipo ${this.tipoDte}`;
  }
}
