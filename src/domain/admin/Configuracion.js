/**
 * Value Object: Configuracion
 * Representa un par clave/valor de configuración global del sistema.
 * No depende de ninguna capa de infraestructura.
 */
export class Configuracion {
  /** @param {string} clave @param {string} valor @param {string|null} descripcion */
  constructor(clave, valor, descripcion = null) {
    this.clave = clave?.trim() ?? '';
    this.valor = valor ?? '';
    this.descripcion = descripcion ?? null;
  }

  /** Claves de solo lectura que no se pueden modificar desde la UI */
  static CLAVES_READONLY = new Set(['iva_tasa']);

  /** @param {string} clave */
  static esReadonly(clave) {
    return Configuracion.CLAVES_READONLY.has(clave);
  }

  /** Valor numérico de la configuración, o null si no es convertible */
  valorNumerico() {
    const n = Number(this.valor);
    return isNaN(n) ? null : n;
  }
}
