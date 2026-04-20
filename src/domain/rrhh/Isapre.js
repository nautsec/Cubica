/**
 * Entidad de dominio: Isapre (Institución de Salud Previsional)
 * Representa una Isapre del sistema previsional chileno.
 * 
 * Normativa DT Chile:
 * - Cotización mínima legal: 7% del sueldo imponible (igual que Fonasa)
 * - Cada Isapre ofrece planes con cotizaciones superiores al 7%
 * - Puede incluir monto fijo adicional en UF
 */
export class Isapre {
  constructor({
    id,
    codigo,
    nombre,
    estado,
  }) {
    this.id = id ?? null;
    this.codigo = codigo;
    this.nombre = nombre;
    this.estado = estado ?? 'activa';
  }

  /** Verifica si la Isapre está activa */
  estaActiva() {
    return this.estado === 'activa';
  }

  /** Validaciones de negocio */
  validar() {
    const errores = [];

    if (!this.codigo || this.codigo.trim() === '') {
      errores.push('El código de Isapre es obligatorio');
    }

    if (!this.nombre || this.nombre.trim() === '') {
      errores.push('El nombre de Isapre es obligatorio');
    }

    if (errores.length > 0) {
      throw new Error(`Validación Isapre fallida: ${errores.join(', ')}`);
    }
  }
}
