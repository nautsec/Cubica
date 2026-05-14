/**
 * Caso de Uso: ObtenerProyeccionFlujoCaja
 * Calcula la liquidez estimada en los próximos 90 días.
 */
export class ObtenerProyeccionFlujoCaja {
  /**
   * @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} facturaRepo
   * @param {import('../../domain/gastos/IGastoRepository.js').IGastoRepository} gastoRepo
   * @param {import('../../domain/rrhh/ILiquidacionRepository.js').ILiquidacionRepository} liquidacionRepo
   */
  constructor(facturaRepo, gastoRepo, liquidacionRepo) {
    this.facturaRepo = facturaRepo;
    this.gastoRepo = gastoRepo;
    this.liquidacionRepo = liquidacionRepo;
  }

  async ejecutar() {
    const hoy = new Date();
    const proyeccion = {
      ingresos: 0,
      egresos: 0,
      saldoProyectado: 0
    };

    // 1. Facturas pendientes de cobro (vencimiento <= 90 días)
    const facturas = await this.facturaRepo.listar({ estado: 'pendiente' });
    facturas.forEach(f => {
      const vencimiento = new Date(f.fechaVencimiento);
      if (vencimiento >= hoy && (vencimiento - hoy) / (1000 * 60 * 60 * 24) <= 90) {
        proyeccion.ingresos += f.calcularTotal();
      }
    });

    // 2. Gastos estimados (vencimiento/fecha emisión en próximos 90 días)
    const gastos = await this.gastoRepo.listar({});
    gastos.forEach(g => {
      const fecha = new Date(g.fechaEmision);
      if (fecha >= hoy && (fecha - hoy) / (1000 * 60 * 60 * 24) <= 90) {
        proyeccion.egresos += g.montoTotal;
      }
    });

    proyeccion.saldoProyectado = proyeccion.ingresos - proyeccion.egresos;
    return proyeccion;
  }
}
