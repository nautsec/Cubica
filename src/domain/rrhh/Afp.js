/**
 * Entidad de dominio: AFP (Administradora de Fondos de Pensiones)
 * Representa una AFP del sistema previsional chileno.
 * 
 * Normativa DT Chile:
 * - Cotización obligatoria: 10% del sueldo imponible
 * - Comisión variable: cada AFP define su porcentaje (ej: 1.44%)
 * - Tasa total AFP = cotizaciónObligatoria + comisión
 */
export class Afp {
  constructor({
    id,
    codigo,
    nombre,
    cotizacionObligatoria,
    comision,
    estado,
    vigenciaDesde,
    vigenciaHasta,
  }) {
    this.id = id ?? null;
    this.codigo = codigo;
    this.nombre = nombre;
    this.cotizacionObligatoria = Number(cotizacionObligatoria ?? 0.10);
    this.comision = Number(comision ?? 0);
    this.estado = estado ?? 'activa';
    this.vigenciaDesde = vigenciaDesde ?? null;
    this.vigenciaHasta = vigenciaHasta ?? null;
  }

  /**
   * Tasa total que se descuenta al trabajador (cotización + comisión).
   * Ej: 10% + 1.44% = 11.44% → 0.1144
   */
  get tasaTotal() {
    return this.cotizacionObligatoria + this.comision;
  }

  /**
   * Calcula el monto total a descontar sobre un sueldo imponible.
   * @param {number} sueldoImponible - Sueldo base imponible en CLP
   * @returns {number} Monto descuento AFP en CLP (entero)
   */
  calcularDescuento(sueldoImponible) {
    return Math.round(sueldoImponible * this.tasaTotal);
  }

  /** Verifica si la AFP está activa */
  estaActiva() {
    return this.estado === 'activa';
  }

  /** Verifica si la AFP está vigente en una fecha */
  estaVigente(fecha = new Date()) {
    if (!this.vigenciaDesde) return this.estaActiva();
    
    const fechaCheck = fecha instanceof Date ? fecha : new Date(fecha);
    const desde = new Date(this.vigenciaDesde);
    const hasta = this.vigenciaHasta ? new Date(this.vigenciaHasta) : null;

    if (fechaCheck < desde) return false;
    if (hasta && fechaCheck > hasta) return false;
    
    return this.estaActiva();
  }

  /** Validaciones de negocio */
  validar() {
    const errores = [];

    if (!this.codigo || this.codigo.trim() === '') {
      errores.push('El código de AFP es obligatorio');
    }

    if (!this.nombre || this.nombre.trim() === '') {
      errores.push('El nombre de AFP es obligatorio');
    }

    if (this.cotizacionObligatoria < 0 || this.cotizacionObligatoria > 1) {
      errores.push('La cotización obligatoria debe estar entre 0% y 100%');
    }

    if (this.comision < 0 || this.comision > 0.1) {
      errores.push('La comisión debe estar entre 0% y 10%');
    }

    if (errores.length > 0) {
      throw new Error(`Validación AFP fallida: ${errores.join(', ')}`);
    }
  }
}
