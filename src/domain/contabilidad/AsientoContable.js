import { LineaAsiento } from './LineaAsiento.js';

/**
 * Entidad de dominio: AsientoContable (Póliza / Libro Diario)
 * Aplica la regla de partida doble: Σdebe === Σhaber.
 * No depende de ninguna capa de infraestructura.
 */
export class AsientoContable {
  /**
   * @param {{ id?: number|null, numero?: string|null, fecha?: Date|string, concepto: string,
   *           lineas?: object[], estado?: 'borrador'|'confirmado', periodo: string }} props
   */
  constructor({ id, numero, fecha, concepto, lineas, estado, periodo }) {
    this.id = id ?? null;
    this.numero = numero ?? null;
    this.fecha = fecha ? new Date(fecha) : new Date();
    this.concepto = concepto;
    this.lineas = (lineas ?? []).map((l) =>
      l instanceof LineaAsiento ? l : new LineaAsiento(l)
    );
    this.estado = estado ?? 'borrador';
    this.periodo = periodo; // formato YYYY-MM
  }

  /** @returns {number} */
  get totalDebe() {
    return this.lineas.reduce((s, l) => s + l.debe, 0);
  }

  /** @returns {number} */
  get totalHaber() {
    return this.lineas.reduce((s, l) => s + l.haber, 0);
  }

  /**
   * Valida que el asiento cuadre (partida doble).
   * @throws {Error} si no cuadra o tiene menos de 2 líneas.
   */
  validarPartidaDoble() {
    if (this.lineas.length < 2) {
      throw new Error('El asiento debe tener al menos dos líneas contables.');
    }
    const diferencia = Math.abs(this.totalDebe - this.totalHaber);
    if (diferencia > 0.01) {
      throw new Error(
        `El asiento no cuadra: Debe $${this.totalDebe.toFixed(2)} ≠ Haber $${this.totalHaber.toFixed(2)}.`
      );
    }
    return true;
  }

  /**
   * Confirma el asiento después de validar partida doble.
   * @throws {Error} si ya está confirmado o no cuadra.
   */
  confirmar() {
    if (this.estado === 'confirmado') {
      throw new Error('El asiento ya está confirmado.');
    }
    this.validarPartidaDoble();
    this.estado = 'confirmado';
  }
}
