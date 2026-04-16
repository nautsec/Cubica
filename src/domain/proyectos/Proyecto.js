/**
 * Entidad de dominio: Proyecto
 * No depende de ninguna capa de infraestructura.
 */
export class Proyecto {
  constructor({
    id, codigo, nombre, descripcion,
    clienteId, clienteNombre,
    estado, presupuesto,
    fechaInicio, fechaFin,
    cuentaContableId, facturaIds,
  }) {
    this.id = id ?? null;
    this.codigo = codigo;
    this.nombre = nombre;
    this.descripcion = descripcion ?? '';
    this.clienteId = clienteId ?? null;
    this.clienteNombre = clienteNombre ?? '';
    this.estado = estado ?? 'planificado'; // planificado | activo | en_pausa | completado | cancelado
    this.presupuesto = Number(presupuesto ?? 0);
    this.fechaInicio = fechaInicio ?? null;
    this.fechaFin = fechaFin ?? null;
    this.cuentaContableId = cuentaContableId ?? null;
    this.facturaIds = facturaIds ?? [];
  }

  activar() {
    if (!['planificado', 'en_pausa'].includes(this.estado)) {
      throw new Error('Solo se puede activar un proyecto planificado o en pausa.');
    }
    this.estado = 'activo';
  }

  pausar() {
    if (this.estado !== 'activo') throw new Error('Solo se puede pausar un proyecto activo.');
    this.estado = 'en_pausa';
  }

  completar() {
    if (this.estado === 'cancelado') throw new Error('No se puede completar un proyecto cancelado.');
    this.estado = 'completado';
  }

  cancelar() {
    if (this.estado === 'completado') throw new Error('No se puede cancelar un proyecto ya completado.');
    this.estado = 'cancelado';
  }

  /** @param {number} id */
  vincularFactura(id) {
    if (!this.facturaIds.includes(id)) this.facturaIds.push(id);
  }
}
