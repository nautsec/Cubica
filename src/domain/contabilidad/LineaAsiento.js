/**
 * Value Object: LineaAsiento
 * Representa un movimiento individual dentro de un asiento contable.
 * Solo puede tener debe O haber (no ambos en la misma línea).
 * Los montos son enteros CLP (sin decimales).
 */
export class LineaAsiento {
  /**
   * @param {{ id?: number|null, cuentaId: number,
   *           cuentaCodigo?: string, cuentaNombre?: string,
   *           debe?: number, haber?: number }} props
   */
  constructor({ id, cuentaId, cuentaCodigo, cuentaNombre, debe, haber }) {
    this.id = id ?? null;
    this.cuentaId = Number(cuentaId);
    this.cuentaCodigo = cuentaCodigo ?? null;
    this.cuentaNombre = cuentaNombre ?? null;
    this.debe = Math.trunc(Number(debe) || 0);
    this.haber = Math.trunc(Number(haber) || 0);

    if (this.debe < 0 || this.haber < 0) {
      throw new Error('Los montos de debe y haber no pueden ser negativos.');
    }
    if (this.debe === 0 && this.haber === 0) {
      throw new Error('Cada línea de asiento debe tener un monto en debe o haber mayor a cero.');
    }
    if (this.debe > 0 && this.haber > 0) {
      throw new Error('Una línea no puede tener monto en debe y haber simultáneamente.');
    }
  }
}
