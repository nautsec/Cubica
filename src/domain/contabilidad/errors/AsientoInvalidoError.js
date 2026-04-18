/**
 * Error de dominio: AsientoInvalidoError
 * Se lanza cuando un asiento contable viola la regla de partida doble
 * o cualquier otra restricción de negocio del dominio contable.
 */
export class AsientoInvalidoError extends Error {
  /**
   * @param {string} mensaje  Descripción del problema (visible al usuario).
   * @param {{ debe?: number, haber?: number }} [detalles]
   */
  constructor(mensaje, detalles = {}) {
    super(mensaje);
    this.name = 'AsientoInvalidoError';
    this.detalles = detalles;
    // Mantener la pila de llamadas correcta en V8
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AsientoInvalidoError);
    }
  }
}
