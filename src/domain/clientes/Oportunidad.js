/**
 * Oportunidad.js — Entidad de dominio para Oportunidades CRM
 * No depende de ninguna capa de infraestructura.
 */

const ETAPAS_VALIDAS = ['prospecto', 'calificacion', 'propuesta', 'negociacion', 'cerrada_ganada', 'cerrada_perdida'];
const ETAPAS_TERMINALES = ['cerrada_ganada', 'cerrada_perdida'];

export class Oportunidad {
  constructor({
    id,
    clienteId,
    titulo,
    descripcion,
    valorEstimado,
    etapa,
    probabilidad,
    fechaCierreEstimada,
    responsable,
    notas,
    createdAt,
    updatedAt,
  }) {
    this.id = id ?? null;
    this.clienteId = clienteId;
    this.titulo = titulo;
    this.descripcion = descripcion ?? null;
    this.valorEstimado = valorEstimado ?? 0;
    this.etapa = etapa ?? 'prospecto';
    this.probabilidad = probabilidad ?? 0;
    this.fechaCierreEstimada = fechaCierreEstimada ?? null;
    this.responsable = responsable ?? null;
    this.notas = notas ?? null;
    this.createdAt = createdAt ?? null;
    this.updatedAt = updatedAt ?? null;

    this.#validar();
  }

  #validar() {
    if (!this.clienteId) throw new Error('La oportunidad debe estar asociada a un cliente.');
    if (!this.titulo || this.titulo.trim() === '') throw new Error('El título de la oportunidad es obligatorio.');
    if (!ETAPAS_VALIDAS.includes(this.etapa)) {
      throw new Error(`Etapa inválida: "${this.etapa}". Valores permitidos: ${ETAPAS_VALIDAS.join(', ')}.`);
    }
    if (this.probabilidad < 0 || this.probabilidad > 100) {
      throw new Error('La probabilidad debe estar entre 0 y 100.');
    }
    if (this.valorEstimado < 0) {
      throw new Error('El valor estimado no puede ser negativo.');
    }
  }

  /** @returns {boolean} */
  esTerminal() {
    return ETAPAS_TERMINALES.includes(this.etapa);
  }

  /**
   * Avanza la etapa si no es terminal.
   * @param {string} nuevaEtapa
   */
  cambiarEtapa(nuevaEtapa) {
    if (this.esTerminal()) {
      throw new Error(`La oportunidad está en etapa terminal "${this.etapa}" y no puede modificarse.`);
    }
    if (!ETAPAS_VALIDAS.includes(nuevaEtapa)) {
      throw new Error(`Etapa inválida: "${nuevaEtapa}".`);
    }
    this.etapa = nuevaEtapa;
  }
}
