/**
 * Error personalizado para validaciones de DTE (Documento Tributario Electrónico).
 * Acumula múltiples errores de validación técnica y de negocio según normas del SII.
 */
export class DteValidationError extends Error {
  constructor(errores = []) {
    super('Error de validación DTE');
    this.name = 'DteValidationError';
    this.errores = errores;
  }
}
