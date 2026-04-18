/**
 * ClienteInvalidoError.js — Error de dominio para validaciones de Cliente
 * Capa de Dominio — sin dependencias externas
 */
export class ClienteInvalidoError extends Error {
  /**
   * @param {string} mensaje — descripción legible del error de validación
   */
  constructor(mensaje) {
    super(mensaje);
    this.name = 'ClienteInvalidoError';
  }
}
