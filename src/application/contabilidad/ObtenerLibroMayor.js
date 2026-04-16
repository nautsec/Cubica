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
   * @param {{ cuentaId: number|string }} params
   * @returns {Promise<{ cuenta: object, movimientos: object[], saldoFinal: number }>}
   */
  async ejecutar({ cuentaId }) {
    const cuenta = await this.cuentaRepo.buscarPorId(Number(cuentaId));
    if (!cuenta) throw new Error('Cuenta no encontrada.');

    const movimientos = await this.asientoRepo.obtenerMovimientosPorCuenta(Number(cuentaId));

    const esDeudor = cuenta.naturaleza() === 'deudor';
    let saldoAcumulado = 0;

    const movimientosConSaldo = movimientos.map((m) => {
      saldoAcumulado += esDeudor ? m.debe - m.haber : m.haber - m.debe;
      return { ...m, saldo: saldoAcumulado };
    });

    const totalDebe = movimientosConSaldo.reduce((s, m) => s + m.debe, 0);
    const totalHaber = movimientosConSaldo.reduce((s, m) => s + m.haber, 0);

    return { cuenta, movimientos: movimientosConSaldo, saldoFinal: saldoAcumulado, totalDebe, totalHaber };
  }
}
