/**
 * Entidad de dominio: Empleado
 * No depende de ninguna capa de infraestructura.
 */
export class Empleado {
  constructor({
    id,
    codigo,
    rut,
    nombre,
    apellidoPaterno,
    apellidoMaterno,
    email,
    telefono,
    cargo,
    departamento,
    fechaIngreso,
    fechaSalida,
    estado,
    tipoContrato,
    sueldoBase,
  }) {
    this.id = id ?? null;
    this.codigo = codigo ?? null;
    this.rut = rut ?? null;
    this.nombre = nombre;
    this.apellidoPaterno = apellidoPaterno;
    this.apellidoMaterno = apellidoMaterno ?? null;
    this.email = email;
    this.telefono = telefono ?? null;
    this.cargo = cargo;
    this.departamento = departamento;
    this.fechaIngreso = fechaIngreso ?? new Date();
    this.fechaSalida = fechaSalida ?? null;
    this.estado = estado ?? 'activo'; // activo | inactivo | licencia
    this.tipoContrato = tipoContrato ?? 'indefinido'; // indefinido | plazo_fijo | honorarios
    this.sueldoBase = sueldoBase ?? 0;
  }

  /** Nombre completo del empleado */
  get nombreCompleto() {
    return [this.nombre, this.apellidoPaterno, this.apellidoMaterno]
      .filter(Boolean)
      .join(' ');
  }

  /** Sueldo líquido estimado (descuenta previsión 10% + salud 7%) */
  get sueldoLiquidoEstimado() {
    if (this.tipoContrato === 'honorarios') return this.sueldoBase;
    const descuento = this.sueldoBase * 0.17; // AFP 10% + Salud 7%
    return Math.round(this.sueldoBase - descuento);
  }

  estaActivo() {
    return this.estado === 'activo';
  }

  desactivar() {
    if (this.estado === 'inactivo') throw new Error('El empleado ya está inactivo.');
    this.estado = 'inactivo';
    this.fechaSalida = this.fechaSalida ?? new Date();
  }

  reactivar() {
    if (this.estado === 'activo') throw new Error('El empleado ya está activo.');
    this.estado = 'activo';
    this.fechaSalida = null;
  }
}
