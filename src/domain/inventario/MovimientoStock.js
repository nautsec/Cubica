/**
 * Entidad de dominio: MovimientoStock
 * Representa una entrada o salida de inventario.
 * Sin dependencias de infraestructura.
 */
export class MovimientoStock {
  constructor({
    id,
    productoId,
    tipo,
    cantidad,
    stockAnterior,
    stockResultante,
    motivo,
    referencia,
    proyectoId,
    gastoId,
    facturaId,
    creadoEn,
  }) {
    this.id = id ?? null;
    this.productoId = Number(productoId);
    this.tipo = tipo; // 'entrada' | 'salida' | 'ajuste'
    this.cantidad = Number(cantidad);
    this.stockAnterior = Number(stockAnterior ?? 0);
    this.stockResultante = Number(stockResultante ?? 0);
    this.motivo = motivo ?? null;
    this.referencia = referencia ?? null;
    this.proyectoId = proyectoId ?? null;
    this.gastoId = gastoId ?? null;
    this.facturaId = facturaId ?? null;
    this.creadoEn = creadoEn ?? null;
  }

  /** Retorna +cantidad para entradas, -cantidad para salidas */
  deltaStock() {
    if (this.tipo === 'entrada') return this.cantidad;
    if (this.tipo === 'salida') return -this.cantidad;
    return this.stockResultante - this.stockAnterior; // ajuste
  }
}
