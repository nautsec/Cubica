/**
 * Entidad de dominio: OrdenCompra
 * Representa una solicitud formal de compra emitida a un proveedor.
 *
 * Estados:
 *   borrador          → en preparación, aún no enviada al proveedor
 *   enviada           → transmitida al proveedor, en espera de entrega
 *   recibida_parcial  → se recibió parte de los ítems
 *   recibida          → recepción completa; puede generar un Gasto
 *   anulada           → cancelada
 */
import { LineaOrdenCompra } from './LineaOrdenCompra.js';
import { TASA_IVA } from '../shared/Constantes.js';

export class OrdenCompra {
  constructor({
    id,
    numero,
    proveedorId,
    fechaEmision,
    fechaEntregaEsperada,
    estado,
    descripcion,
    proyectoId,
    notas,
    lineas,
  }) {
    this.id = id ?? null;
    this.numero = numero ?? null;
    this.proveedorId = proveedorId;
    this.fechaEmision = fechaEmision ?? new Date().toISOString().slice(0, 10);
    this.fechaEntregaEsperada = fechaEntregaEsperada ?? null;
    this.estado = estado ?? 'borrador';
    this.descripcion = descripcion ?? null;
    this.proyectoId = proyectoId ?? null;
    this.notas = notas ?? null;
    this.lineas = (lineas ?? []).map(
      (l) => l instanceof LineaOrdenCompra ? l : new LineaOrdenCompra(l),
    );
  }

  /** Total neto de la orden (suma de líneas) */
  get montoNeto() {
    return this.lineas.reduce((sum, l) => sum + l.montoNeto, 0);
  }

  /** Total IVA de la orden (19%) */
  get montoIva() {
    return Math.round(this.montoNeto * TASA_IVA);
  }

  /** Total con IVA */
  get montoTotal() {
    return this.montoNeto + this.montoIva;
  }

  /** Estados que permiten edición */
  get esEditable() {
    return this.estado === 'borrador';
  }

  /** Transiciones válidas desde el estado actual */
  get transicionesValidas() {
    const mapa = {
      borrador: ['enviada', 'anulada'],
      enviada: ['recibida_parcial', 'recibida', 'anulada'],
      recibida_parcial: ['recibida', 'anulada'],
      recibida: [],
      anulada: [],
    };
    return mapa[this.estado] ?? [];
  }

  /** Valida y aplica un cambio de estado */
  cambiarEstado(nuevoEstado) {
    if (!this.transicionesValidas.includes(nuevoEstado)) {
      throw new Error(
        `Transición inválida: ${this.estado} → ${nuevoEstado}. ` +
        `Permitidas: ${this.transicionesValidas.join(', ') || 'ninguna'}`,
      );
    }
    this.estado = nuevoEstado;
  }
}
