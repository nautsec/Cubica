/**
 * Entidad de dominio: ActivoFijo
 * Representa un activo depreciable de la empresa.
 * No depende de ninguna capa de infraestructura.
 */
export class ActivoFijo {
  /**
   * @param {{
   *   id?: number|null,
   *   nombre: string,
   *   descripcion?: string|null,
   *   categoria?: string|null,
   *   valorCompra: number,
   *   valorResidual?: number,
   *   fechaAdquisicion: string|Date,
   *   vidaUtilMeses: number,
   *   metodoDepreciacion?: 'lineal'|'acelerada',
   *   depreciacionAcumulada?: number,
   *   activo?: boolean,
   * }} props
   */
  constructor({
    id,
    nombre,
    descripcion,
    categoria,
    valorCompra,
    valorResidual,
    fechaAdquisicion,
    vidaUtilMeses,
    metodoDepreciacion,
    depreciacionAcumulada,
    activo,
  }) {
    this.id = id ?? null;
    this.nombre = nombre;
    this.descripcion = descripcion ?? null;
    this.categoria = categoria ?? null;
    this.valorCompra = valorCompra;
    this.valorResidual = valorResidual ?? 0;
    this.fechaAdquisicion = new Date(fechaAdquisicion);
    this.vidaUtilMeses = vidaUtilMeses;
    this.metodoDepreciacion = metodoDepreciacion ?? 'lineal';
    this.depreciacionAcumulada = depreciacionAcumulada ?? 0;
    this.activo = activo ?? true;
  }

  /** Valor en libros actual */
  get valorLibro() {
    return Math.max(this.valorCompra - this.depreciacionAcumulada, this.valorResidual);
  }

  /** Indica si el activo está completamente depreciado */
  get estaDepreciado() {
    return this.valorLibro <= this.valorResidual;
  }

  /**
   * Calcula la cuota de depreciación mensual.
   * @returns {number} cuota en CLP (entero)
   */
  cuotaDepreciacionMensual() {
    if (this.estaDepreciado) return 0;

    if (this.metodoDepreciacion === 'acelerada') {
      // Doble saldo decreciente
      const tasa = 2 / this.vidaUtilMeses;
      const cuota = Math.round(tasa * this.valorLibro);
      // No puede bajar del valor residual
      const maxCuota = this.valorLibro - this.valorResidual;
      return Math.min(cuota, maxCuota);
    }

    // Método lineal
    return Math.round((this.valorCompra - this.valorResidual) / this.vidaUtilMeses);
  }

  /**
   * Valida que los datos sean consistentes.
   * @throws {Error}
   */
  validar() {
    if (!this.nombre?.trim()) throw new Error('El nombre del activo es obligatorio.');
    if (this.valorCompra <= 0) throw new Error('El valor de compra debe ser mayor a cero.');
    if (this.valorResidual < 0) throw new Error('El valor residual no puede ser negativo.');
    if (this.valorResidual >= this.valorCompra) throw new Error('El valor residual debe ser menor al valor de compra.');
    if (this.vidaUtilMeses < 1) throw new Error('La vida útil debe ser al menos 1 mes.');
    if (!['lineal', 'acelerada'].includes(this.metodoDepreciacion)) {
      throw new Error('Método de depreciación inválido. Use lineal o acelerada.');
    }
  }
}
