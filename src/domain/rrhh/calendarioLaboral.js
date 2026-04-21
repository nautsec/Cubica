/**
 * Utilidades de calendario laboral — Normativa Código del Trabajo Chile
 *
 * Jornada ordinaria: art. 22 CT → 5 días a la semana (lunes a viernes).
 * La jornada de lunes a sábado aplica solo cuando el contrato lo establece
 * explícitamente (contrato con jornada de 6 días).
 *
 * El sistema distingue dos tipos de trabajadores:
 *   - jornada5: lunes a viernes (estándar).
 *   - jornada6: lunes a sábado (requiere pacto expreso).
 */

/**
 * Retorna los días hábiles de un período (AAAAMM).
 * Excluye sábados y domingos (y opcionalmente los sábados según tipo de jornada).
 *
 * @param {string} periodo  - AAAAMM, ej: '202604'
 * @param {'jornada5'|'jornada6'} tipoJornada - 'jornada5' (lunes-viernes) | 'jornada6' (lunes-sábado)
 * @returns {number}
 */
export function calcularDiasHabiles(periodo, tipoJornada = 'jornada5') {
  if (!/^\d{6}$/.test(periodo)) throw new Error(`Período inválido: ${periodo}. Formato esperado: AAAAMM`);

  const anio = parseInt(periodo.slice(0, 4), 10);
  const mes = parseInt(periodo.slice(4, 6), 10) - 1; // 0-indexed

  const primerDia = new Date(anio, mes, 1);
  const ultimoDia = new Date(anio, mes + 1, 0); // último día del mes

  let habiles = 0;
  const cursor = new Date(primerDia);

  while (cursor <= ultimoDia) {
    const diaSemana = cursor.getDay(); // 0=dom, 1=lun, ..., 6=sáb
    if (tipoJornada === 'jornada5') {
      // Lunes (1) a Viernes (5)
      if (diaSemana >= 1 && diaSemana <= 5) habiles++;
    } else {
      // Lunes (1) a Sábado (6)
      if (diaSemana >= 1 && diaSemana <= 6) habiles++;
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return habiles;
}

/**
 * Indica si una fecha (string YYYY-MM-DD o Date) es fin de semana.
 * @param {string|Date} fecha
 * @returns {boolean}
 */
export function esFindeSemana(fecha) {
  const d = typeof fecha === 'string' ? new Date(fecha + 'T12:00:00') : new Date(fecha);
  const dia = d.getDay();
  return dia === 0 || dia === 6; // 0=domingo, 6=sábado
}

/**
 * Indica si una fecha es sábado.
 * @param {string|Date} fecha
 * @returns {boolean}
 */
export function esSabado(fecha) {
  const d = typeof fecha === 'string' ? new Date(fecha + 'T12:00:00') : new Date(fecha);
  return d.getDay() === 6;
}

/**
 * Indica si una fecha es domingo.
 * @param {string|Date} fecha
 * @returns {boolean}
 */
export function esDomingo(fecha) {
  const d = typeof fecha === 'string' ? new Date(fecha + 'T12:00:00') : new Date(fecha);
  return d.getDay() === 0;
}

/**
 * Retorna el nombre del día de la semana en español para una fecha.
 * @param {string|Date} fecha
 * @returns {string}
 */
export function nombreDiaSemana(fecha) {
  const d = typeof fecha === 'string' ? new Date(fecha + 'T12:00:00') : new Date(fecha);
  return d.toLocaleDateString('es-CL', { weekday: 'long' });
}
