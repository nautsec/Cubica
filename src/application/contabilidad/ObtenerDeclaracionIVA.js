/**
 * Caso de uso: ObtenerDeclaracionIVA
 * Calcula el Formulario 29 (IVA mensual) para un periodo YYYY-MM:
 *   Débito fiscal  = suma IVA de facturas emitidas del periodo
 *   Crédito fiscal = suma IVA de gastos/compras del periodo
 *   IVA a pagar    = débito - crédito  (si > 0)
 *   Remanente CF   = crédito - débito  (si crédito > débito)
 *
 * Tasa IVA: 19% (SII Chile)
 */
export class ObtenerDeclaracionIVA {
  static TASA_IVA = 0.19;

  /**
   * @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} facturaRepo
   * @param {import('../../domain/gastos/IGastoRepository.js').IGastoRepository} gastoRepo
   */
  constructor(facturaRepo, gastoRepo) {
    this.facturaRepo = facturaRepo;
    this.gastoRepo = gastoRepo;
  }

  /**
   * @param {{ periodo: string }} params  formato YYYY-MM
   * @returns {Promise<{
   *   periodo: string,
   *   ventas:  object[],
   *   compras: object[],
   *   debitoFiscal:    number,
   *   creditoFiscal:   number,
   *   ivaPagar:        number,
   *   remanenteCredito: number,
   *   totalVentasNeto: number,
   *   totalComprasNeto: number,
   * }>}
   */
  async ejecutar({ periodo }) {
    if (!periodo || !/^\d{4}-\d{2}$/.test(periodo)) {
      throw new Error('Debe indicar un periodo válido en formato YYYY-MM.');
    }

    const [anio, mes] = periodo.split('-').map(Number);
    const inicioMes = new Date(anio, mes - 1, 1);
    const finMes = new Date(anio, mes, 0);   // último día del mes

    const todasFacturas = await this.facturaRepo.listar({});
    const ventas = todasFacturas.filter((f) => {
      if (f.estado === 'anulado') return false;
      const fe = new Date(f.fechaEmision);
      return fe >= inicioMes && fe <= finMes;
    });

    const compras = await this.gastoRepo.listar({ periodo });

    const calcIvaVenta = (f) => {
      const total = typeof f.calcularTotal === 'function' ? f.calcularTotal() : 0;
      const neto = Math.round(total / (1 + ObtenerDeclaracionIVA.TASA_IVA));
      return { neto, iva: total - neto };
    };

    const ventasConDetalle = ventas.map((f) => ({ ...f, ...calcIvaVenta(f) }));
    const totalVentasNeto = ventasConDetalle.reduce((s, f) => s + f.neto, 0);
    const debitoFiscal = ventasConDetalle.reduce((s, f) => s + f.iva, 0);

    const totalComprasNeto = compras.reduce((s, g) => s + (g.montoNeto ?? 0), 0);
    const creditoFiscal = compras.reduce((s, g) => {
      const ivaRecuperable = Math.max(0, (g.montoIva ?? 0) - (g.ivaNoRecuperable ?? 0));
      return s + ivaRecuperable;
    }, 0);

    const diferencia = debitoFiscal - creditoFiscal;
    const ivaPagar = diferencia > 0 ? diferencia : 0;
    const remanenteCredito = diferencia < 0 ? Math.abs(diferencia) : 0;

    return {
      periodo,
      ventas: ventasConDetalle,
      compras,
      debitoFiscal,
      creditoFiscal,
      ivaPagar,
      remanenteCredito,
      totalVentasNeto,
      totalComprasNeto,
    };
  }
}
