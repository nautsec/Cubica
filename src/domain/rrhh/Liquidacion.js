/**
 * Entidad de dominio: Liquidacion
 * Representa la liquidación de sueldo mensual de un empleado.
 *
 * Normativa DT Chile:
 *   - AFP: 10% cotización obligatoria (tasaAfp configurable por empleado)
 *   - Salud: 7% Fonasa o plan Isapre (tasaSalud configurable)
 *   - Horas extra diurnas: recargo 50% sobre valor hora normal (art. 32 CT)
 *   - Valor hora normal: sueldoBase / diasHabiles / 8
 *   - diasHabiles se calcula automáticamente (lunes-viernes del período, art. 22 CT)
 *   - Todos los montos en CLP (integer)
 *
 * Estados:
 *   borrador  → en preparación, aún no firmada
 *   emitida   → firmada y entregada al empleado
 *   pagada    → transferencia ejecutada
 */
export class Liquidacion {
  constructor({
    id,
    empleadoId,
    periodo,           // AAAAMM (ej. '202603')
    // Haberes
    sueldoBase,
    diasTrabajados,
    diasHabiles,
    horasExtra,
    valorHoraExtra,
    bonoProduccion,
    bonoAsistencia,
    otrosHaberes,
    // Descuentos previsionales
    tasaAfp,
    montoAfp,
    tasaSalud,
    montoSalud,
    montoImpuesto,    // Impuesto Único (puede ser 0)
    otrosDescuentos,
    // Totales
    totalHaberes,
    totalDescuentos,
    montoLiquido,
    // Control
    estado,
    fechaPago,
    notas,
  }) {
    this.id = id ?? null;
    this.empleadoId = empleadoId;
    this.periodo = periodo;
    // Haberes
    this.sueldoBase = Math.round(Number(sueldoBase ?? 0));
    this.diasTrabajados = Number(diasTrabajados ?? 0);
    this.diasHabiles = Number(diasHabiles ?? 30);
    this.horasExtra = Number(horasExtra ?? 0);
    this.valorHoraExtra = Math.round(Number(valorHoraExtra ?? 0));
    this.bonoProduccion = Math.round(Number(bonoProduccion ?? 0));
    this.bonoAsistencia = Math.round(Number(bonoAsistencia ?? 0));
    this.otrosHaberes = Math.round(Number(otrosHaberes ?? 0));
    // Descuentos
    this.tasaAfp = Number(tasaAfp ?? 0.10);
    this.montoAfp = Math.round(Number(montoAfp ?? 0));
    this.tasaSalud = Number(tasaSalud ?? 0.07);
    this.montoSalud = Math.round(Number(montoSalud ?? 0));
    this.montoImpuesto = Math.round(Number(montoImpuesto ?? 0));
    this.otrosDescuentos = Math.round(Number(otrosDescuentos ?? 0));
    // Totales
    this.totalHaberes = Math.round(Number(totalHaberes ?? 0));
    this.totalDescuentos = Math.round(Number(totalDescuentos ?? 0));
    this.montoLiquido = Math.round(Number(montoLiquido ?? 0));
    // Control
    this.estado = estado ?? 'borrador';
    this.fechaPago = fechaPago ?? null;
    this.notas = notas ?? null;
  }

  /**
   * Sueldo proporcional según días trabajados.
   * Si el empleado trabajó todos los días hábiles, es el sueldo base completo.
   */
  get sueldoProporcional() {
    if (this.diasHabiles === 0) return this.sueldoBase;
    return Math.round((this.sueldoBase / this.diasHabiles) * this.diasTrabajados);
  }

  /** Monto por horas extra (valorHoraExtra × cantidad) */
  get montoHorasExtra() {
    return Math.round(this.valorHoraExtra * this.horasExtra);
  }

  /**
   * Recalcula todos los totales a partir de los campos base.
   * Retorna la misma instancia (mutación in-place) para facilitar su uso.
   */
  recalcular() {
    const sueldoImponible = this.sueldoProporcional + this.montoHorasExtra + this.bonoProduccion;

    this.totalHaberes = sueldoImponible + this.bonoAsistencia + this.otrosHaberes;
    this.montoAfp = Math.round(sueldoImponible * this.tasaAfp);
    this.montoSalud = Math.round(sueldoImponible * this.tasaSalud);
    this.totalDescuentos = this.montoAfp + this.montoSalud + this.montoImpuesto + this.otrosDescuentos;
    this.montoLiquido = this.totalHaberes - this.totalDescuentos;
    return this;
  }

  /** Transiciones válidas desde el estado actual */
  get transicionesValidas() {
    const mapa = {
      borrador: ['emitida'],
      emitida: ['pagada'],
      pagada: [],
    };
    return mapa[this.estado] ?? [];
  }

  cambiarEstado(nuevoEstado) {
    if (!this.transicionesValidas.includes(nuevoEstado)) {
      throw new Error(
        `Transición inválida: ${this.estado} → ${nuevoEstado}. ` +
        `Permitidas: ${this.transicionesValidas.join(', ') || 'ninguna'}`,
      );
    }
    this.estado = nuevoEstado;
  }
}
