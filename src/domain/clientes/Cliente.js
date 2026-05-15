/**
 * Entidad de dominio: Cliente
 * No depende de ninguna capa de infraestructura.
 */
import { validarRut, formatearRut } from '../shared/validarRut.js';
import { ClienteInvalidoError } from './errors/ClienteInvalidoError.js';

const TIPOS_VALIDOS = ['persona_natural', 'persona_juridica'];
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    region,
    contacto,
    estado,
    notas,
    createdAt,
    updatedAt,
  }) {
    this.id = id ?? null;
    this.codigo = codigo;
    this.nombre = nombre;
    this.rut = rut ? formatearRut(rut) : null; // Normalizar al guardar
    this.tipo = tipo ?? 'persona_juridica';     // persona_natural | persona_juridica
    this.giro = giro ?? null;                   // Actividad económica (SII)
    this.email = email ?? null;
    this.telefono = telefono ?? null;
    this.direccion = direccion ?? null;
    this.comuna = comuna ?? null;
    this.region = region ?? null;
    this.contacto = contacto ?? null;
    this.estado = estado ?? 'activo';
    this.notas = notas ?? null;
    this.createdAt = createdAt ?? null;
    this.updatedAt = updatedAt ?? null;
  }

  /**
   * Valida las reglas de negocio de la entidad.
   * @throws {ClienteInvalidoError} si algún campo no cumple las reglas.
   */
  validar() {
    if (!this.nombre || this.nombre.trim() === '') {
      throw new ClienteInvalidoError('El nombre o razón social es obligatorio.');
    }
    if (!TIPOS_VALIDOS.includes(this.tipo)) {
      throw new ClienteInvalidoError(
        `Tipo de persona inválido: "${this.tipo}". Use "persona_natural" o "persona_juridica".`
      );
    }
    if (this.rut && !validarRut(this.rut)) {
      throw new ClienteInvalidoError(`El RUT "${this.rut}" no es válido (dígito verificador incorrecto).`);
    }
    if (this.email && !REGEX_EMAIL.test(this.email)) {
      throw new ClienteInvalidoError(`El email "${this.email}" no tiene un formato válido.`);
    }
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
