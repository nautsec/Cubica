import { Empresa } from '../../admin/Empresa.js';
import { DteValidationError } from '../errors/DteValidationError.js';

/**
 * Servicio de dominio para validar documentos tributarios según reglas del SII Chile.
 * Capa de Dominio — Lógica pura sin dependencias de infraestructura.
 */
export class DteValidator {
  /**
   * Realiza validaciones técnicas y de negocio sobre un documento (Factura o Boleta).
   * @param {Object} documento Instancia de Factura o Boleta.
   * @param {Empresa} empresa Instancia del emisor (Empresa).
   * @throws {DteValidationError} Si se encuentran errores.
   * @returns {boolean} true si es válido.
   */
  static validar(documento, empresa) {
    const errores = [];

    // 1. Validar Datos del Emisor (Mandatorios para el SII)
    if (!empresa.nombre) errores.push('Emisor: La razón social es obligatoria.');
    if (!empresa.rut) {
      errores.push('Emisor: El RUT es obligatorio.');
    } else if (!Empresa.validarRut(empresa.rut)) {
      errores.push('Emisor: El RUT no es válido.');
    }
    if (!empresa.giro) errores.push('Emisor: El giro es obligatorio.');
    if (!empresa.direccion) errores.push('Emisor: La dirección es obligatoria.');
    if (!empresa.comuna) errores.push('Emisor: La comuna es obligatoria.');
    if (!empresa.ciudad) errores.push('Emisor: La ciudad es obligatoria.');

    // 2. Validar Datos del Receptor
    if (documento.tipoDte === 33) { // Factura Electrónica
      if (!documento.rutReceptor) {
        errores.push('Receptor: El RUT es obligatorio para Factura Electrónica.');
      } else {
        const fullRut = `${documento.rutReceptor}-${documento.dvReceptor}`;
        if (!Empresa.validarRut(fullRut)) {
          errores.push('Receptor: El RUT no es válido.');
        }
      }
    } else if (documento.tipoDte === 39) { // Boleta Electrónica
      if (documento.rutReceptor) {
        const fullRut = `${documento.rutReceptor}-${documento.dvReceptor}`;
        if (!Empresa.validarRut(fullRut)) {
          errores.push('Receptor: El RUT ingresado no es válido.');
        }
      }
      // El receptor es opcional en boletas (Consumidor Final)
    }

    // 3. Validar Ítems
    if (!documento.items || documento.items.length === 0) {
      errores.push('Documento: Debe contener al menos un ítem.');
    }

    // 4. Validar Montos (Deben ser enteros para el SII Chile)
    // El SII no acepta decimales en los montos totales de los DTEs.
    const neto = Math.round(documento.calcularSubtotal());
    const iva = Math.round(documento.calcularIva());
    const total = Math.round(documento.calcularTotal());

    // Regla de cuadratura: Neto + IVA = Total (con margen de 1 peso por redondeo)
    if (Math.abs(neto + iva - total) > 1) {
      errores.push(`Documento: Error de cuadratura. Monto Neto (${neto}) + IVA (${iva}) no coincide con el Total (${total}).`);
    }

    if (errores.length > 0) {
      throw new DteValidationError(errores);
    }

    return true;
  }
}
