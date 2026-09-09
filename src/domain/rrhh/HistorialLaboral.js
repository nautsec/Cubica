/**
 * Entidad de dominio: HistorialLaboral
 * Registra modificaciones contractuales y de remuneración de empleados (DT Chile).
 * Capa de Dominio — pura, sin dependencias de infraestructura.
 */
export class HistorialLaboral {
  /**
   * @param {object} params
   * @param {number} [params.id]
   * @param {number} params.empleadoId
   * @param {string} params.campoModificado
   * @param {string|null} [params.valorAntiguo]
   * @param {string|null} [params.valorNuevo]
   * @param {Date} [params.fechaCambio]
   * @param {string} [params.motivo]
   * @param {number|null} [params.modificadoPor]
   */
  constructor({
    id = null,
    empleadoId,
    campoModificado,
    valorAntiguo = null,
    valorNuevo = null,
    fechaCambio = new Date(),
    motivo = 'Actualización de ficha',
    modificadoPor = null,
  }) {
    if (!empleadoId) {
      throw new Error('El ID de empleado es obligatorio para registrar historial laboral.');
    }
    if (!campoModificado || typeof campoModificado !== 'string') {
      throw new Error('El campo modificado es obligatorio.');
    }

    this.id = id;
    this.empleadoId = Number(empleadoId);
    this.campoModificado = campoModificado.trim();
    this.valorAntiguo = valorAntiguo !== null && valorAntiguo !== undefined ? String(valorAntiguo) : null;
    this.valorNuevo = valorNuevo !== null && valorNuevo !== undefined ? String(valorNuevo) : null;
    this.fechaCambio = fechaCambio instanceof Date ? fechaCambio : new Date(fechaCambio);
    this.motivo = motivo ? String(motivo).trim() : 'Actualización de ficha';
    this.modificadoPor = modificadoPor ? Number(modificadoPor) : null;
  }
}
