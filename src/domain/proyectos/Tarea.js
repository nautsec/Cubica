/**
 * Entidad de dominio: Tarea
 * Pertenece a un Proyecto. No depende de infraestructura.
 */
export class Tarea {
  constructor({
    id, proyectoId, titulo, descripcion,
    estado, fechaVencimiento, responsable,
    horasEstimadas, horasReales,
  }) {
    this.id = id ?? null;
    this.proyectoId = proyectoId;
    this.titulo = titulo;
    this.descripcion = descripcion ?? '';
    this.estado = estado ?? 'pendiente'; // pendiente | en_progreso | completada
    this.fechaVencimiento = fechaVencimiento ?? null;
    this.responsable = responsable ?? '';
    this.horasEstimadas = Number(horasEstimadas ?? 0);
    this.horasReales = Number(horasReales ?? 0);
  }

  iniciar() {
    if (this.estado !== 'pendiente') throw new Error('La tarea ya fue iniciada.');
    this.estado = 'en_progreso';
  }

  completar() {
    if (this.estado === 'completada') throw new Error('La tarea ya está completada.');
    this.estado = 'completada';
  }

  /** @returns {number} Porcentaje de avance en horas (0–100) */
  porcentajeHoras() {
    if (!this.horasEstimadas) return 0;
    return Math.min(100, Math.round((this.horasReales / this.horasEstimadas) * 100));
  }
}
