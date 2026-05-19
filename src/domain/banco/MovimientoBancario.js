/**
 * MovimientoBancario — Entidad de dominio
 *
 * Representa un movimiento de la cartola bancaria (cargo o abono).
 * Puede conciliarse contra una factura emitida (cobro) o un gasto (pago).
 */
export class MovimientoBancario {
  constructor({
    id,
    fecha,
    descripcion,
    cargo,
    abono,
    saldo,
    tipo,
    conciliado,
    facturaId,
    gastoId,
    notas,
    origen,
    periodo,
    metodoConciliacion,
    conciliadoPor,
    fechaConciliacion,
  }) {
    this.id = id ?? null;
    this.fecha = fecha;
    this.descripcion = descripcion;
    this.cargo = cargo ?? 0;
    this.abono = abono ?? 0;
    this.saldo = saldo ?? 0;
    this.tipo = tipo; // 'cargo' | 'abono'
    this.conciliado = conciliado ?? false;
    this.facturaId = facturaId ?? null;
    this.gastoId = gastoId ?? null;
    this.notas = notas ?? null;
    this.origen = origen ?? 'csv_bci';
    this.periodo = periodo ?? null;
    this.metodoConciliacion = metodoConciliacion ?? null;
    this.conciliadoPor = conciliadoPor ?? null;
    this.fechaConciliacion = fechaConciliacion ?? null;
  }

  /** Monto relevante del movimiento (cargo o abono) */
  get monto() {
    return this.tipo === 'cargo' ? this.cargo : this.abono;
  }
}
