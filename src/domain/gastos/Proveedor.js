import { validarRut } from '../shared/validarRut.js';

/**
 * Entidad de dominio: Proveedor
 * Representa a una empresa o persona natural que emite documentos de compra.
 * No depende de ninguna capa de infraestructura.
 *
 * Tipos de persona (SII Chile):
 *   persona_natural    → RUT de persona
 *   persona_juridica   → RUT de empresa (giro obligatorio)
 */
export class Proveedor {
  constructor({
    id,
    rut,
    razonSocial,
    nombreFantasia,
    giro,
    tipoPersona,
    email,
    telefono,
    sitioWeb,
    direccion,
    comuna,
    ciudad,
    region,
    condicionPago,
    cuentaContableId,
    activo,
    notas,
  }) {
    this.id = id ?? null;
    this.rut = rut;
    this.razonSocial = razonSocial;
    this.nombreFantasia = nombreFantasia ?? null;
    this.giro = giro ?? null;
    this.tipoPersona = tipoPersona ?? 'persona_juridica';
    this.email = email ?? null;
    this.telefono = telefono ?? null;
    this.sitioWeb = sitioWeb ?? null;
    this.direccion = direccion ?? null;
    this.comuna = comuna ?? null;
    this.ciudad = ciudad ?? null;
    this.region = region ?? null;
    this.condicionPago = condicionPago ?? 30; // días de crédito
    this.cuentaContableId = cuentaContableId ?? null;
    this.activo = activo ?? true;
    this.notas = notas ?? null;
  }

  /** Nombre para mostrar: prefiere razón social */
  get nombreMostrar() {
    return this.razonSocial ?? this.nombreFantasia ?? this.rut;
  }

  /** Valida dígito verificador del RUT chileno */
  static validarRut(rut) {
    return validarRut(rut);
  }
}
