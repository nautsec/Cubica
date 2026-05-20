/**
 * validarRut.js — Validación y formateo de RUT chileno
 * Algoritmo módulo 11 según SII Chile
 * Capa de Dominio — sin dependencias externas
 */

/**
 * Limpia el RUT eliminando puntos y guión.
 * @param {string} rut
 * @returns {string} RUT sólo con dígitos y dígito verificador (ej. "123456789")
 */
function limpiarRut(rut) {
  return String(rut).replace(/\./g, '').replace(/-/g, '').trim().toUpperCase();
}

/**
 * Valida un RUT chileno usando el algoritmo módulo 11.
 * @param {string} rut — puede venir con o sin formato (ej. "12.345.678-9" o "123456789")
 * @returns {boolean}
 */
export function validarRut(rut) {
  if (!rut || typeof rut !== 'string') return false;

  const limpio = limpiarRut(rut);
  if (limpio.length < 2) return false;

  const cuerpo = limpio.slice(0, -1);
  const dvIngresado = limpio.slice(-1);

  if (!/^\d+$/.test(cuerpo)) return false;

  // Cálculo módulo 11
  let suma = 0;
  let multiplicador = 2;

  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += parseInt(cuerpo[i], 10) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }

  const resto = suma % 11;
  const dvCalculado = 11 - resto === 11 ? '0' : 11 - resto === 10 ? 'K' : String(11 - resto);

  return dvCalculado === dvIngresado;
}

/**
 * Formatea un RUT al estándar SII Chile: XX.XXX.XXX-X
 * @param {string} rut — puede venir con o sin formato
 * @returns {string} RUT formateado o cadena vacía si es inválido
 */
export function formatearRut(rut) {
  if (!rut) return '';
  const limpio = limpiarRut(rut);
  if (limpio.length < 2) return '';

  const cuerpo = limpio.slice(0, -1);
  const dv = limpio.slice(-1);

  // Insertar puntos cada 3 dígitos de derecha a izquierda
  const cuerpoFormateado = cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  return `${cuerpoFormateado}-${dv}`;
}
