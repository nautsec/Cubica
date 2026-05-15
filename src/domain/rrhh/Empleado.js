/**
 * Entidad de dominio: Empleado
 * No depende de ninguna capa de infraestructura.
 *
 * Tasas previsionales SII / DT Chile (normativa vigente):
 *   AFP: 10% de cotización obligatoria (+ comisión variable según AFP, incluida en tasaAfp)
 *   Salud: 7% Fonasa o plan Isapre (mínimo 7%)
 *
 * Todos los montos en CLP (integer, sin decimales).
 */

import { validarRut, formatearRut } from '../shared/validarRut.js';
import { TASA_AFP_LEGAL, TASA_SALUD_LEGAL } from '../shared/Constantes.js';

/** Valor hora diurna = sueldoBase / 30 días / 8 horas */
export const valorHoraNormal = (sueldoBase) => Math.round(sueldoBase / 30 / 8);

/** Hora extra diurna = 50% recargo sobre hora normal (DT Chile) */
export const valorHoraExtra = (sueldoBase) => Math.round(valorHoraNormal(sueldoBase) * 1.5);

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
    // Datos personales adicionales
    fechaNacimiento,
    genero,
    direccion,
    comunaResidencia,
    // Previsión AFP
    afp, // DEPRECADO: nombre como STRING
    afpId,
    afpRelacion, // Objeto Afp cargado desde relación Sequelize
    tasaAfp,
    // Previsión Salud
    previsionSalud, // DEPRECADO: nombre como STRING
    tipoPrevision,
    isapreId,
    isapreRelacion, // Objeto Isapre cargado desde relación
    planIsapre,
    cotizacionPactadaIsapre,
    cotizacionUfIsapre,
    tasaSalud,
    // Pago
    banco,
    tipoCuenta,
    numeroCuenta,
    // Emergencia
    nombreContactoEmergencia,
    telefonoContactoEmergencia,
  }) {
    this.id = id ?? null;
    this.codigo = codigo ?? null;
    this.rut = rut ? formatearRut(rut) : null;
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
    this.sueldoBase = Math.round(Number(sueldoBase ?? 0));
    // Datos personales
    this.fechaNacimiento = fechaNacimiento ?? null;
    this.genero = genero ?? null;
    this.direccion = direccion ?? null;
    this.comunaResidencia = comunaResidencia ?? null;
    // Previsión AFP
    this.afp = afp ?? null; // DEPRECADO
    this.afpId = afpId ?? null;
    this.afpRelacion = afpRelacion ?? null; // Objeto Afp
    this.tasaAfp = Number(tasaAfp ?? TASA_AFP_LEGAL);
    // Previsión Salud
    this.previsionSalud = previsionSalud ?? 'Fonasa'; // DEPRECADO
    this.tipoPrevision = tipoPrevision ?? 'fonasa';
    this.isapreId = isapreId ?? null;
    this.isapreRelacion = isapreRelacion ?? null; // Objeto Isapre
    this.planIsapre = planIsapre ?? null;
    this.cotizacionPactadaIsapre = Number(cotizacionPactadaIsapre ?? 0);
    this.cotizacionUfIsapre = Number(cotizacionUfIsapre ?? 0);
    this.tasaSalud = Number(tasaSalud ?? TASA_SALUD_LEGAL);
    // Pago
    this.banco = banco ?? null;
    this.tipoCuenta = tipoCuenta ?? null;
    this.numeroCuenta = numeroCuenta ?? null;
    // Emergencia
    this.nombreContactoEmergencia = nombreContactoEmergencia ?? null;
    this.telefonoContactoEmergencia = telefonoContactoEmergencia ?? null;
  }

  /** Nombre completo del empleado */
  get nombreCompleto() {
    return [this.nombre, this.apellidoPaterno, this.apellidoMaterno]
      .filter(Boolean)
      .join(' ');
  }

  /** Monto descuento AFP en CLP */
  get montoAfp() {
    if (this.tipoContrato === 'honorarios') return 0;
    
    // Si tiene AFP relacionada (objeto Afp), usar su método calcularDescuento
    if (this.afpRelacion && typeof this.afpRelacion.calcularDescuento === 'function') {
      return this.afpRelacion.calcularDescuento(this.sueldoBase);
    }
    
    // Fallback: usar tasa AFP almacenada
    return Math.round(this.sueldoBase * this.tasaAfp);
  }

  /** Monto descuento salud en CLP */
  get montoSalud() {
    if (this.tipoContrato === 'honorarios') return 0;
    
    // Cotización mínima legal (7%)
    const cotizacionLegal = Math.round(this.sueldoBase * TASA_SALUD_LEGAL);

    // Si es Isapre con cotización pactada
    if (this.tipoPrevision === 'isapre') {
      let montoIsapre = 0;
      
      // 1. Prioridad: Cotización pactada en UF (si se implementara valorUF)
      // if (this.cotizacionUfIsapre > 0) {
      //   montoIsapre = Math.round(this.cotizacionUfIsapre * valorUF);
      // } 
      
      // 2. Porcentaje pactado (debe ser >= 7%)
      if (this.cotizacionPactadaIsapre > 0) {
        montoIsapre = Math.round(this.sueldoBase * this.cotizacionPactadaIsapre);
      }

      // En Chile, si el plan de Isapre es menor al 7%, se debe pagar el 7% igualmente (excedentes)
      return Math.max(montoIsapre, cotizacionLegal);
    }
    
    // Fonasa: 7% fijo
    return cotizacionLegal;
  }

  /** Total descuentos previsionales en CLP */
  get totalDescuentosPrevisionales() {
    return this.montoAfp + this.montoSalud;
  }

  /** Sueldo líquido estimado (sin considerar impuesto único ni otros descuentos) */
  get sueldoLiquidoEstimado() {
    if (this.tipoContrato === 'honorarios') return this.sueldoBase;
    return Math.round(this.sueldoBase - this.totalDescuentosPrevisionales);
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
