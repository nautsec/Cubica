export class ObtenerLibroMayor {
  /**
   * @param {import('../../domain/contabilidad/ICuentaRepository.js').ICuentaRepository} cuentaRepo
   * @param {import('../../domain/contabilidad/IAsientoRepository.js').IAsientoRepository} asientoRepo
   */
  constructor(cuentaRepo, asientoRepo) {
    this.cuentaRepo = cuentaRepo;
    this.asientoRepo = asientoRepo;
  }

  /**
   * @param {{ cuentaId: number|string, fechaInicio?: string, fechaFin?: string }} params
   * @returns {Promise<{ cuenta: object, movimientos: object[], saldoFinal: number, saldoInicial: number, totalDebe: number, totalHaber: number }>}
   */
  async ejecutar({ cuentaId, fechaInicio, fechaFin }) {
    const cuenta = await this.cuentaRepo.buscarPorId(Number(cuentaId));
    if (!cuenta) throw new Error('Cuenta no encontrada.');

    const esDeudor = cuenta.naturaleza() === 'deudor';
    let saldoInicial = 0;

    if (fechaInicio) {
      const { sumaDebe, sumaHaber } = await this.asientoRepo.obtenerSaldoAcumuladoAntesDe(Number(cuentaId), fechaInicio);
      saldoInicial = esDeudor ? (sumaDebe - sumaHaber) : (sumaHaber - sumaDebe);
    }

    const movimientos = await this.asientoRepo.obtenerMovimientosPorCuenta(Number(cuentaId), { fechaInicio, fechaFin });

    let saldoAcumulado = saldoInicial;

    const movimientosConSaldo = movimientos.map((m) => {
      saldoAcumulado += esDeudor ? m.debe - m.haber : m.haber - m.debe;
      return { ...m, saldo: saldoAcumulado };
    });

    const totalDebe = movimientosConSaldo.reduce((s, m) => s + m.debe, 0);
    const totalHaber = movimientosConSaldo.reduce((s, m) => s + m.haber, 0);

    return { 
      cuenta, 
      movimientos: movimientosConSaldo, 
      saldoInicial,
      saldoFinal: saldoAcumulado, 
      totalDebe, 
      totalHaber 
    };
  }
}
