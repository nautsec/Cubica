/**
 * Entidad de dominio: LineaOrdenCompra
 * Representa un ítem dentro de una Orden de Compra.
 */
import { TASA_IVA } from '../shared/Constantes.js';

export class LineaOrdenCompra {
  constructor({
    id,
    ordenCompraId,
    descripcion,
    cantidad,
    precioUnitario,
    productoId,
  }) {
    this.id = id ?? null;
    this.ordenCompraId = ordenCompraId ?? null;
    this.descripcion = descripcion;
    this.cantidad = Number(cantidad ?? 1);
    this.precioUnitario = Math.round(Number(precioUnitario ?? 0));
    this.productoId = productoId ?? null;
  }

  /** Monto neto de la línea (sin IVA) */
  get montoNeto() {
    return Math.round(this.cantidad * this.precioUnitario);
  }

  /** IVA de la línea al 19% */
  get montoIva() {
    return Math.round(this.montoNeto * TASA_IVA);
  }

  /** Total de la línea con IVA */
  get montoTotal() {
    return this.montoNeto + this.montoIva;
  }
}
