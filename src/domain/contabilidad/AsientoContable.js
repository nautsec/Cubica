import { LineaAsiento } from './LineaAsiento.js';
import { AsientoInvalidoError } from './errors/AsientoInvalidoError.js';

/**
 * Entidad de dominio: AsientoContable (Póliza / Libro Diario)
 * Aplica la regla de partida doble: Σdebe === Σhaber.
 * No depende de ninguna capa de infraestructura.
 */
export class AsientoContable {
  /**
   * @param {{ id?: number|null, numero?: string|null, fecha?: Date|string,
   *           concepto: string, lineas?: object[], estado?: 'borrador'|'confirmado',
   *           tipo?: 'diario'|'ajuste'|'apertura'|'cierre',
   *           periodo: string, facturaId?: number|null, gastoId?: number|null }} props
   */
  constructor({ id, numero, fecha, concepto, lineas, estado, tipo, periodo, facturaId, gastoId }) {
    this.id = id ?? null;
    this.numero = numero ?? null;
    this.fecha = fecha ? new Date(fecha) : new Date();
    this.concepto = concepto;
    this.tipo = tipo ?? 'diario';
    this.lineas = (lineas ?? []).map((l) =>
      l instanceof LineaAsiento ? l : new LineaAsiento(l)
    );
    this.estado = estado ?? 'borrador';
    this.periodo = periodo; // formato YYYY-MM
    this.facturaId = facturaId ?? null;
    this.gastoId = gastoId ?? null;
  }

  /** @returns {number} */
  get totalDebe() {
    return this.lineas.reduce((s, l) => s + l.debe, 0);
  }

  /** @returns {number} */
  get totalHaber() {
    return this.lineas.reduce((s, l) => s + l.haber, 0);
  }

  /** @returns {boolean} */
  get estaCuadrado() {
    return this.totalDebe === this.totalHaber && this.lineas.length >= 2;
  }

  /** @returns {boolean} */
  get esDeCierre() {
    return this.tipo === 'cierre';
  }

  /**
   * Formatea un monto CLP para mensajes de error.
   * @param {number} monto
   * @returns {string}
   */
  #formatCLP(monto) {
    return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(monto);
  }

  /**
   * Valida las reglas de negocio de partida doble.
   * @throws {AsientoInvalidoError} si el asiento no es válido.
   */
  validar() {
    if (this.lineas.length < 2) {
      throw new AsientoInvalidoError(
        'El asiento debe tener al menos dos líneas contables (una deudora y una acreedora).'
      );
    }

    // Verificar cuentas repetidas
    const cuentaIds = this.lineas.map((l) => l.cuentaId);
    const idsUnicos = new Set(cuentaIds);
    if (idsUnicos.size !== cuentaIds.length) {
      throw new AsientoInvalidoError(
        'El asiento contiene cuentas repetidas. Cada cuenta puede aparecer solo una vez por asiento.'
      );
    }

    if (this.totalDebe !== this.totalHaber) {
      throw new AsientoInvalidoError(
        `Desbalance: Debe ${this.#formatCLP(this.totalDebe)} ≠ Haber ${this.#formatCLP(this.totalHaber)}. Diferencia: ${this.#formatCLP(Math.abs(this.totalDebe - this.totalHaber))}.`,
        { debe: this.totalDebe, haber: this.totalHaber }
      );
    }

    return true;
  }

  /**
   * Valida que el asiento cuadre (partida doble) — alias para compatibilidad.
   * @throws {AsientoInvalidoError} si no cuadra o tiene menos de 2 líneas.
   */
  validarPartidaDoble() {
    return this.validar();
  }

  /**
   * Confirma el asiento después de validar partida doble.
   * @throws {AsientoInvalidoError} si no cuadra.
   * @throws {Error} si ya está confirmado.
   */
  confirmar() {
    if (this.estado === 'confirmado') {
      throw new Error('El asiento ya está confirmado.');
    }
    this.validar();
    this.estado = 'confirmado';
  }
}
