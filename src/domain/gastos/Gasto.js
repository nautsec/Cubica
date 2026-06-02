import { TASA_IVA } from '../shared/Constantes.js';
import { validarRut, formatearRut } from '../shared/validarRut.js';

/**
 * Entidad de dominio: Gasto
 * Representa un documento de compra recibido (DTE tipo 33, 46, 56, 61).
 * No depende de ninguna capa de infraestructura.
 *
 * Tipos DTE de compra SII Chile:
 *   33 = Factura electrónica
 *   46 = Liquidación-Factura electrónica
 *   56 = Nota de débito electrónica
 *   61 = Nota de crédito electrónica
 */
export class Gasto {
  constructor({
    id,
    rutProveedor,
    nombreProveedor,
    tipoDte,
    folio,
    fechaEmision,
    montoNeto,
    montoIva,
    montoExento,
    montoTotal,
    estadoRcv,
    categoria,
    descripcion,
    proyectoId,
    cuentaContableId,
    origen,
    fechaAcuse,
    periodoRcv,
    fechaRecepcion,
    tipoCompra,
    ivaNoRecuperable,
    documentoId,
  }) {
    this.id = id ?? null;
    this.rutProveedor = rutProveedor;
    this.nombreProveedor = nombreProveedor;
    this.tipoDte = tipoDte ?? 33;
    this.folio = Number(folio);
    this.fechaEmision = fechaEmision;
    this.montoNeto = Math.round(Number(montoNeto ?? 0));
    this.montoIva = Math.round(Number(montoIva ?? 0));
    this.montoExento = Math.round(Number(montoExento ?? 0));
    this.montoTotal = Math.round(Number(montoTotal ?? 0));
    this.estadoRcv = estadoRcv ?? 'REGISTRO'; // REGISTRO | PENDIENTE | NO_INCLUIR
    this.categoria = categoria ?? null;
    this.descripcion = descripcion ?? null;
    this.proyectoId = proyectoId ?? null;
    this.cuentaContableId = cuentaContableId ?? null;
    this.origen = origen ?? 'manual'; // manual | sii_rcv | csv
    this.fechaAcuse = fechaAcuse ?? null;
    this.periodoRcv = periodoRcv ?? null;
    this.fechaRecepcion = fechaRecepcion ?? null;
    this.tipoCompra = tipoCompra ?? null;
    this.ivaNoRecuperable = Math.round(Number(ivaNoRecuperable ?? 0));
    this.documentoId = documentoId ?? null;
  }

  /**
   * Valida las reglas de negocio del gasto.
   * @throws {Error} si los datos son inválidos.
   */
  validar() {
    if (!this.rutProveedor) throw new Error('El RUT del proveedor es obligatorio.');
    if (!validarRut(this.rutProveedor)) {
      throw new Error(`El RUT "${this.rutProveedor}" no es válido.`);
    }
    this.rutProveedor = formatearRut(this.rutProveedor);

    if (this.folio <= 0) throw new Error('El folio debe ser un número positivo.');
    if (this.montoTotal < 0) throw new Error('El monto total no puede ser negativo.');
  }

  /** Calcula IVA esperado sobre el monto neto (19%) */
  calcularIvaEsperado() {
    return Math.round(this.montoNeto * TASA_IVA);
  }

  /** Calcula total esperado: neto + IVA + exento */
  calcularTotalEsperado() {
    return this.montoNeto + this.calcularIvaEsperado() + this.montoExento;
  }

  /**
   * Indica si el IVA registrado coincide con el 19% del neto.
   * Permite tolerancia de ±1 CLP por redondeo del SII.
   */
  ivaConsistente() {
    return Math.abs(this.montoIva - this.calcularIvaEsperado()) <= 1;
  }
}
