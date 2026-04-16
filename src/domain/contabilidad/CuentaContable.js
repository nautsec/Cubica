/**
 * Entidad de dominio: CuentaContable
 * Nodo del Plan de Cuentas SII Chile.
 * No depende de ninguna capa de infraestructura.
 */
export class CuentaContable {
  /**
   * @param {{ id?: number|null, codigo: string, nombre: string,
   *           tipo: 'activo'|'pasivo'|'patrimonio'|'ingreso'|'costo'|'gasto',
   *           nivel?: number, codigoPadre?: string|null,
   *           esDetalle?: boolean, activa?: boolean }} props
   */
  constructor({ id, codigo, nombre, tipo, nivel, codigoPadre, esDetalle, activa }) {
    this.id = id ?? null;
    this.codigo = codigo;
    this.nombre = nombre;
    this.tipo = tipo;
    this.nivel = nivel ?? 1;
    this.codigoPadre = codigoPadre ?? null;
    this.esDetalle = esDetalle ?? true;
    this.activa = activa ?? true;
  }

  /** @returns {boolean} */
  admiteMovimientos() {
    return this.esDetalle && this.activa;
  }

  /** @returns {'deudor'|'acreedor'} */
  naturaleza() {
    return ['activo', 'costo', 'gasto'].includes(this.tipo) ? 'deudor' : 'acreedor';
  }
}
