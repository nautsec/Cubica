/**
 * Entidad de dominio: CuentaContable
 * Nodo del Plan de Cuentas SII Chile.
 * No depende de ninguna capa de infraestructura.
 */
export class CuentaContable {
  /**
   * @param {{ id?: number|null, codigo: string, nombre: string,
   *           tipo: 'activo'|'pasivo'|'patrimonio'|'ingreso'|'costo'|'gasto',
   *           naturaleza?: 'deudora'|'acreedora'|null,
   *           nivel?: number, codigoPadre?: string|null,
   *           esDetalle?: boolean, activa?: boolean }} props
   */
  constructor({ id, codigo, nombre, tipo, naturaleza, nivel, codigoPadre, esDetalle, activa }) {
    this.id = id ?? null;
    this.codigo = codigo;
    this.nombre = nombre;
    this.tipo = tipo;
    this.naturaleza = naturaleza ?? CuentaContable.naturalezaPorTipo(tipo);
    this.nivel = nivel ?? 1;
    this.codigoPadre = codigoPadre ?? null;
    this.esDetalle = esDetalle ?? true;
    this.activa = activa ?? true;
  }

  /** @returns {boolean} */
  admiteMovimientos() {
    return this.esDetalle && this.activa;
  }

  /**
   * Infiere la naturaleza contable según el tipo de cuenta SII Chile.
   * @param {string} tipo
   * @returns {'deudora'|'acreedora'}
   */
  static naturalezaPorTipo(tipo) {
    return ['activo', 'costo', 'gasto'].includes(tipo) ? 'deudora' : 'acreedora';
  }
}
