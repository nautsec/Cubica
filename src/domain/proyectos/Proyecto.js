/**
 * Entidad de dominio: Proyecto
 * No depende de ninguna capa de infraestructura.
 */
export class Proyecto {
  constructor({
    id, codigo, nombre, descripcion,
    clienteId, clienteNombre,
    estado, presupuesto, costoReal,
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
    this.costoReal = Number(costoReal ?? 0);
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

  /**
   * Calcula el saldo disponible del presupuesto.
   * @param {number} montoFacturado - Total facturado y vinculado al proyecto (CLP)
   * @param {number} costoManoObra  - Costo acumulado de mano de obra por tareas (CLP)
   * @param {number} costoGastos    - Costo acumulado de gastos reales vinculados (CLP)
   * @returns {{ saldo: number, desviacion: number, pctEjecucion: number }}
   */
  calcularSaldo(montoFacturado = 0, costoManoObra = 0, costoGastos = 0) {
    const gastado = costoGastos + costoManoObra;
    const saldo = this.presupuesto - gastado; // El saldo es presupuesto - costos (la facturación es ingreso)
    const pctEjecucion = this.presupuesto > 0
      ? Math.round((gastado / this.presupuesto) * 100)
      : 0;
    return { saldo, desviacion: -saldo, pctEjecucion };
  }
}
