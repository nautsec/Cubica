/**
 * Entidad de dominio: Integracion
 * Representa una integración de terceros con acceso a la API de Cúbica ERP.
 * Genera un JWT como API Key para autenticar peticiones externas.
 *
 * Permisos disponibles (espejan los módulos del sistema):
 *   clientes | facturacion | boletas | proyectos | inventario | contabilidad | gastos | rrhh
 */

export const PERMISOS_API = Object.freeze([
  'clientes',
  'facturacion',
  'boletas',
  'proyectos',
  'inventario',
  'contabilidad',
  'gastos',
  'rrhh',
]);

export class Integracion {
  constructor({
    id,
    nombre,
    descripcion,
    apiKey,
    permisos,
    activo,
    creadoPor,
    creadoEn,
    ultimoUso,
  }) {
    if (!nombre?.trim()) throw new Error('El nombre de la integración es obligatorio.');
    if (!Array.isArray(permisos) || permisos.length === 0) {
      throw new Error('Debe seleccionar al menos un permiso para la integración.');
    }
    const invalidos = permisos.filter((p) => !PERMISOS_API.includes(p));
    if (invalidos.length > 0) {
      throw new Error(`Permisos no válidos: ${invalidos.join(', ')}`);
    }

    this.id = id ?? null;
    this.nombre = nombre.trim();
    this.descripcion = descripcion?.trim() ?? null;
    this.apiKey = apiKey ?? null;
    this.permisos = [...new Set(permisos)];
    this.activo = activo ?? true;
    this.creadoPor = creadoPor ?? null;
    this.creadoEn = creadoEn ?? new Date();
    this.ultimoUso = ultimoUso ?? null;
  }

  /** @param {string} permiso */
  tienePermiso(permiso) {
    return this.permisos.includes(permiso);
  }

  revocar() {
    this.activo = false;
  }

  reactivar() {
    this.activo = true;
  }

  registrarUso() {
    this.ultimoUso = new Date();
  }
}
