/**
 * Entidad de dominio: Empresa
 * Representación de los datos de la empresa registrada en el SII Chile.
 * No depende de ninguna capa de infraestructura.
 *
 * RUT formato chileno: XX.XXX.XXX-X (máx. 12 caracteres)
 * Dígito verificador: numérico (0-9) o K.
 */
export class Empresa {
  constructor({
    id,
    nombre,
    rut,
    giro,
    direccion,
    ciudad,
    comuna,
    telefono,
    email,
    logoUrl,
    sitioWeb,
    region,
    representanteLegal,
  }) {
    this.id = id ?? 1;
    this.nombre = nombre?.trim() ?? '';
    this.rut = rut?.trim() ?? '';
    this.giro = giro?.trim() ?? '';
    this.direccion = direccion?.trim() ?? '';
    this.ciudad = ciudad?.trim() ?? '';
    this.comuna = comuna?.trim() ?? '';
    this.telefono = telefono?.trim() ?? null;
    this.email = email?.trim().toLowerCase() ?? '';
    this.logoUrl = logoUrl ?? null;
    this.sitioWeb = sitioWeb?.trim() ?? null;
    this.region = region?.trim() ?? null;
    this.representanteLegal = representanteLegal?.trim() ?? null;
  }

  /**
   * Valida el RUT chileno con dígito verificador.
   * Acepta el formato XX.XXX.XXX-X o sin puntos: XXXXXXXX-X
   * @param {string} rut
   * @returns {boolean}
   */
  static validarRut(rut) {
    if (!rut || typeof rut !== 'string') return false;

    // Limpiar puntos y convertir K a k
    const limpio = rut.replace(/\./g, '').replace(/-/g, '').toUpperCase();
    if (limpio.length < 2) return false;

    const cuerpo = limpio.slice(0, -1);
    const dvIngresado = limpio.slice(-1);

    if (!/^\d+$/.test(cuerpo)) return false;

    const dvCalculado = Empresa.#calcularDv(Number(cuerpo));
    return dvCalculado === dvIngresado;
  }

  /**
   * Calcula el dígito verificador de un RUT chileno.
   * @param {number} rut Parte numérica del RUT (sin DV)
   * @returns {string} DV calculado ('0'-'9' o 'K')
   */
  static #calcularDv(rut) {
    let suma = 0;
    let multiplo = 2;
    let rutTemp = rut;

    while (rutTemp > 0) {
      suma += (rutTemp % 10) * multiplo;
      rutTemp = Math.floor(rutTemp / 10);
      multiplo = multiplo < 7 ? multiplo + 1 : 2;
    }

    const resultado = 11 - (suma % 11);
    if (resultado === 11) return '0';
    if (resultado === 10) return 'K';
    return String(resultado);
  }

  /**
   * Valida los campos obligatorios de la empresa.
   * @returns {{ valido: boolean, errores: string[] }}
   */
  validar() {
    const errores = [];

    if (!this.nombre) errores.push('La razón social es obligatoria.');
    if (!this.rut) errores.push('El RUT es obligatorio.');
    else if (!Empresa.validarRut(this.rut)) errores.push('El RUT ingresado no es válido. Formato: XX.XXX.XXX-X');
    if (!this.giro) errores.push('El giro es obligatorio (actividad económica SII).');
    if (!this.direccion) errores.push('La dirección es obligatoria.');
    if (!this.ciudad) errores.push('La ciudad es obligatoria.');
    if (!this.comuna) errores.push('La comuna es obligatoria.');
    if (!this.email) errores.push('El correo electrónico es obligatorio.');
    if (this.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email)) errores.push('El correo electrónico no tiene un formato válido.');

    return { valido: errores.length === 0, errores };
  }
}
