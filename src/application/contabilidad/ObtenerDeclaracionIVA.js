import { TASA_IVA } from '../../domain/shared/Constantes.js';

export class ObtenerDeclaracionIVA {
  /**
   * @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} facturaRepo
   * @param {import('../../domain/gastos/IGastoRepository.js').IGastoRepository} gastoRepo
   */
  constructor(facturaRepo, gastoRepo) {
    this.facturaRepo = facturaRepo;
    this.gastoRepo = gastoRepo;
  }

  /**
   * @param {{ periodo: string }} params - Formato "YYYY-MM"
   */
  async ejecutar({ periodo }) {
    const [anio, mes] = periodo.split('-').map(Number);

    const [facturas, gastos] = await Promise.all([
      this.facturaRepo.listar({ mes, anio, estadoNot: 'anulado' }),
      this.gastoRepo.listar({ mes, anio, estadoRcv: 'REGISTRO' })
    ]);

    // 1. Débito Fiscal (Ventas)
    const totalVentasNeto = facturas.reduce((sum, f) => sum + f.calcularSubtotal(), 0);
    const debitoFiscal = facturas.reduce((sum, f) => sum + f.calcularIva(), 0);

    // 2. Crédito Fiscal (Compras)
    const totalComprasNeto = gastos.reduce((sum, g) => sum + g.montoNeto, 0);
    const creditoFiscal = gastos.reduce((sum, g) => sum + g.montoIva, 0);

    // 3. Resultado Estimado
    const ivaPagar = Math.max(0, debitoFiscal - creditoFiscal);
    const remanenteCredito = Math.max(0, creditoFiscal - debitoFiscal);

    return {
      periodo,
      totalVentasNeto,
      debitoFiscal,
      totalComprasNeto,
      creditoFiscal,
      ivaPagar,
      remanenteCredito,
      ventas: facturas.map(f => ({
        numero: f.numero,
        clienteNombre: f.clienteNombre,
        fechaEmision: f.fechaEmision,
        neto: f.calcularSubtotal(),
        iva: f.calcularIva(),
        total: f.calcularTotal()
      })),
      compras: gastos
    };
  }
}
