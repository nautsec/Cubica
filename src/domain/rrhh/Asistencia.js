/**
 * Entidad de dominio: Asistencia
 * Representa el registro diario de presencia de un empleado.
 *
 * Tipos (normativa DT Chile):
 *   presente          → día trabajado normal
 *   ausente           → inasistencia sin justificación
 *   licencia_medica   → licencia médica (COMPIN / mutualidad)
 *   vacaciones        → feriado legal (art. 67 Código del Trabajo)
 *   feriado           → feriado irrenunciable / festivo
 *   permiso           → permiso autorizado con o sin goce de sueldo
 */
export class Asistencia {
  constructor({
    id,
    empleadoId,
    fecha,
    tipo,
    horasExtra,
    observaciones,
    empleado,
  }) {
    this.id = id ?? null;
    this.empleadoId = empleadoId;
    this.fecha = fecha;
    this.tipo = tipo ?? 'presente';
    this.horasExtra = Math.max(0, Math.round(Number(horasExtra ?? 0)));
    this.observaciones = observaciones ?? null;
    this.empleado = empleado ?? null;
  }

  /** El día cuenta como trabajado para efectos de liquidación */
  get esDiaTrabajado() {
    return ['presente', 'vacaciones', 'feriado', 'permiso'].includes(this.tipo);
  }

  /** Genera clave única para evitar duplicados */
  get clave() {
    return `${this.empleadoId}-${this.fecha}`;
  }
}
