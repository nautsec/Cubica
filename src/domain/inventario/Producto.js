/**
 * Entidad de dominio: Producto
 * Representa un artículo del catálogo de inventario.
 * Sin dependencias de infraestructura.
 */
export class Producto {
  constructor({
    id,
    codigo,
    nombre,
    descripcion,
    unidad,
    categoria,
    precioCompra,
    precioVenta,
    stockActual,
    stockMinimo,
    activo,
  }) {
    this.id = id ?? null;
    this.codigo = codigo;
    this.nombre = nombre;
    this.descripcion = descripcion ?? null;
    this.unidad = unidad ?? 'unidad'; // unidad | kg | lt | m | m2 | caja | otro
    this.categoria = categoria ?? null;
    this.precioCompra = Math.round(Number(precioCompra ?? 0));
    this.precioVenta = Math.round(Number(precioVenta ?? 0));
    this.stockActual = Number(stockActual ?? 0);
    this.stockMinimo = Number(stockMinimo ?? 0);
    this.activo = activo !== false;
  }

  /** Margen de ganancia en CLP */
  margenCLP() {
    return this.precioVenta - this.precioCompra;
  }

  /** Margen de ganancia en porcentaje */
  margenPct() {
    if (this.precioCompra <= 0) return null;
    return Math.round(((this.precioVenta - this.precioCompra) / this.precioCompra) * 100);
  }

  /** True si el stock está por debajo del mínimo */
  stockBajo() {
    return this.stockActual <= this.stockMinimo;
  }

  /** Valor total del stock al precio de compra (CLP) */
  valorStock() {
    return Math.round(this.stockActual * this.precioCompra);
  }
}
