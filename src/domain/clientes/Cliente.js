/**
 * Entidad de dominio: Cliente
 * No depende de ninguna capa de infraestructura.
 */
export class Cliente {
  constructor({
    id,
    codigo,
    nombre,
    rut,
    tipo,
    giro,
    email,
    telefono,
    direccion,
    comuna,
    contacto,
    estado,
    notas,
    createdAt,
    updatedAt,
  }) {
    this.id = id ?? null;
    this.codigo = codigo;
    this.nombre = nombre;
    this.rut = rut ?? null;              // RUT chileno ej. 76.354.771-K
    this.tipo = tipo ?? 'persona_juridica'; // persona_natural | persona_juridica
    this.giro = giro ?? null;            // Actividad económica (SII)
    this.email = email ?? null;
    this.telefono = telefono ?? null;
    this.direccion = direccion ?? null;
    this.comuna = comuna ?? null;
    this.contacto = contacto ?? null;
    this.estado = estado ?? 'activo';
    this.notas = notas ?? null;
    this.createdAt = createdAt ?? null;
    this.updatedAt = updatedAt ?? null;
  }

  /** @returns {boolean} */
  esPersonaJuridica() {
    return this.tipo === 'persona_juridica';
  }

  activar() {
    this.estado = 'activo';
  }

  desactivar() {
    this.estado = 'inactivo';
  }
}
