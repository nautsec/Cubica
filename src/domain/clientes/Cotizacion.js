/**
 * Cotizacion.js — Entidad de dominio para Cotizaciones
 * IVA 19% según normativa SII Chile. Sin dependencias de infraestructura.
 */
import { LineaCotizacion } from './LineaCotizacion.js';
import { TASA_IVA } from '../shared/Constantes.js';

const ESTADOS_VALIDOS = ['borrador', 'enviada', 'aceptada', 'rechazada', 'convertida'];

export class Cotizacion {
  constructor({
    id,
    numero,
    clienteId,
    oportunidadId,
    fecha,
    fechaVencimiento,
    estado,
    subtotal,
    iva,
    total,
    notas,
    lineas,
    createdAt,
    updatedAt,
  }) {
    this.id = id ?? null;
    this.numero = numero ?? null;
    this.clienteId = clienteId;
    this.oportunidadId = oportunidadId ?? null;
    this.fecha = fecha ?? new Date().toISOString().slice(0, 10);
    this.fechaVencimiento = fechaVencimiento ?? null;
    this.estado = estado ?? 'borrador';
    this.subtotal = subtotal ?? 0;
    this.iva = iva ?? 0;
    this.total = total ?? 0;
    this.notas = notas ?? null;
    this.lineas = (lineas ?? []).map((l) => l instanceof LineaCotizacion ? l : new LineaCotizacion(l));
    this.createdAt = createdAt ?? null;
    this.updatedAt = updatedAt ?? null;

    this.#validar();
  }

  #validar() {
    if (!this.clienteId) throw new Error('La cotización debe estar asociada a un cliente.');
    if (!ESTADOS_VALIDOS.includes(this.estado)) {
      throw new Error(`Estado inválido: "${this.estado}". Permitidos: ${ESTADOS_VALIDOS.join(', ')}.`);
    }
  }

  /** Recalcula subtotal, IVA 19% y total a partir de las líneas. */
  calcularTotales() {
    this.subtotal = this.lineas.reduce((acc, l) => acc + l.subtotalLinea, 0);
    this.iva = Math.round(this.subtotal * TASA_IVA);
    this.total = this.subtotal + this.iva;
    return this;
  }

  /**
   * Cambia el estado de la cotización.
   * @param {string} nuevoEstado
   */
  cambiarEstado(nuevoEstado) {
    if (!ESTADOS_VALIDOS.includes(nuevoEstado)) {
      throw new Error(`Estado inválido: "${nuevoEstado}".`);
    }
    this.estado = nuevoEstado;
  }

  /** @returns {boolean} */
  puedeConvertirseAFactura() {
    return this.estado === 'aceptada';
  }
}
