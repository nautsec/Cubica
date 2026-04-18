/**
 * Value Object: Rol
 * Define los roles del sistema y sus permisos de acceso a módulos.
 * No depende de ninguna capa de infraestructura.
 *
 * Roles del sistema Cúbica ERP:
 *   - administracion : acceso total
 *   - contador       : Contabilidad, Gastos, Reportes
 *   - comercial      : Clientes, Facturación, Proyectos
 *   - bodega         : Inventario
 *   - operaciones    : acceso básico (dashboard)
 */
export const ROLES = Object.freeze({
  ADMINISTRACION: 'administracion',
  CONTADOR: 'contador',
  COMERCIAL: 'comercial',
  BODEGA: 'bodega',
  OPERACIONES: 'operaciones',
});

/** @type {Record<string, string[]>} módulos accesibles por cada rol */
export const PERMISOS_MODULO = Object.freeze({
  administracion: ['admin', 'contabilidad', 'gastos', 'clientes', 'facturacion', 'proyectos', 'rrhh', 'inventario', 'usuarios'],
  contador: ['contabilidad', 'gastos'],
  comercial: ['clientes', 'facturacion', 'proyectos'],
  bodega: ['inventario'],
  operaciones: [],
});

export class Rol {
  /** @param {string} valor */
  constructor(valor) {
    if (!Object.values(ROLES).includes(valor)) {
      throw new Error(`Rol no válido: "${valor}". Roles permitidos: ${Object.values(ROLES).join(', ')}`);
    }
    this.valor = valor;
  }

  /** @returns {boolean} */
  esAdmin() {
    return this.valor === ROLES.ADMINISTRACION;
  }

  /**
   * Verifica si el rol tiene acceso al módulo indicado.
   * @param {string} modulo
   * @returns {boolean}
   */
  tieneAcceso(modulo) {
    return PERMISOS_MODULO[this.valor]?.includes(modulo) ?? false;
  }

  /** @returns {string} */
  toString() {
    return this.valor;
  }

  /** @returns {string[]} Todos los roles válidos */
  static todos() {
    return Object.values(ROLES);
  }
}
