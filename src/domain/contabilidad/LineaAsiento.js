/**
 * Value Object: LineaAsiento
 * Representa un movimiento individual dentro de un asiento contable.
 * Solo puede tener debe O haber (no ambos en la misma línea).
 */
export class LineaAsiento {
  /**
   * @param {{ id?: number|null, cuentaId: number, debe?: number, haber?: number }} props
   */
  constructor({ id, cuentaId, debe, haber }) {
    this.id = id ?? null;
    this.cuentaId = Number(cuentaId);
    this.debe = Number(debe) || 0;
    this.haber = Number(haber) || 0;

    if (this.debe < 0 || this.haber < 0) {
      throw new Error('Los montos de debe y haber no pueden ser negativos.');
    }
    if (this.debe === 0 && this.haber === 0) {
      throw new Error('Cada línea de asiento debe tener un monto en debe o haber mayor a cero.');
    }
  }
}
