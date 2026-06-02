/**
 * LineaCotizacion.js — Value Object para las líneas de una cotización
 * IVA 19% SII Chile. Sin dependencias de infraestructura.
 */
export class LineaCotizacion {
  constructor({
    id,
    cotizacionId,
    productoId,
    descripcion,
    cantidad,
    precioUnitario,
    descuento,
    subtotalLinea,
  }) {
    this.id = id ?? null;
    this.cotizacionId = cotizacionId ?? null;
    this.productoId = productoId ?? null;
    this.descripcion = descripcion;
    this.cantidad = Number(cantidad);
    this.precioUnitario = Math.round(Number(precioUnitario)); // CLP entero
    this.descuento = Number(descuento ?? 0);
    this.subtotalLinea = subtotalLinea ?? this.#calcularSubtotal();

    this.#validar();
  }

  #validar() {
    if (!this.descripcion || this.descripcion.trim() === '') throw new Error('La descripción de la línea es obligatoria.');
    if (this.cantidad <= 0) throw new Error('La cantidad debe ser mayor a 0.');
    if (this.precioUnitario <= 0) throw new Error('El precio unitario debe ser mayor a 0.');
    if (this.descuento < 0 || this.descuento > 100) throw new Error('El descuento debe estar entre 0 y 100.');
  }

  #calcularSubtotal() {
    return Math.round(this.cantidad * this.precioUnitario * (1 - this.descuento / 100));
  }

  recalcular() {
    this.subtotalLinea = this.#calcularSubtotal();
    return this;
  }
}
