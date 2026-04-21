/**
 * Entidad de dominio: Asistencia
 * Representa el registro diario de presencia de un empleado.
 *
 * Tipos (normativa DT Chile):
 *   presente                → día trabajado normal (lunes a viernes)
 *   ausente                 → inasistencia sin justificación
 *   licencia_medica         → licencia médica (COMPIN / mutualidad)
 *   vacaciones              → feriado legal (art. 67 Código del Trabajo)
 *   feriado                 → feriado irrenunciable / festivo nacional
 *   permiso                 → permiso autorizado con o sin goce de sueldo
 *   trabajo_fin_de_semana   → trabajo en sábado o domingo con pacto expreso (art. 38 CT)
 *                             Requiere descanso compensatorio y pago recargo 50%
 *
 * Jornada laboral estándar Chile (art. 22 CT):
 *   - Jornada ordinaria: lunes a viernes
 *   - Máximo 45 horas semanales distribuidas en no más de 6 días
 *   - Sábado/Domingo: descanso obligatorio salvo pacto expreso o actividades exceptuadas (art. 38 CT)
 */
import { esFindeSemana } from './calendarioLaboral.js';

/** Tipos válidos de asistencia */
export const TIPOS_ASISTENCIA = [
  'presente',
  'ausente',
  'licencia_medica',
  'vacaciones',
  'feriado',
  'permiso',
  'trabajo_fin_de_semana',
];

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
    return ['presente', 'vacaciones', 'feriado', 'permiso', 'trabajo_fin_de_semana'].includes(this.tipo);
  }

  /**
   * Indica si este registro corresponde a un fin de semana.
   * Los fines de semana requieren tipo 'trabajo_fin_de_semana' para contar como laborados.
   */
  get esDiaNormal() {
    return !esFindeSemana(this.fecha);
  }

  /**
   * Validación de coherencia: si la fecha es fin de semana y el tipo es 'presente',
   * retorna una advertencia. No lanza excepción para no bloquear turnos rotativos.
   * @returns {string|null}
   */
  get advertencia() {
    if (esFindeSemana(this.fecha) && this.tipo === 'presente') {
      return 'La fecha es fin de semana. Use el tipo "Trabajo fin de semana" para registrar jornada con pacto expreso (art. 38 CT).';
    }
    return null;
  }

  /** Genera clave única para evitar duplicados */
  get clave() {
    return `${this.empleadoId}-${this.fecha}`;
  }
}
