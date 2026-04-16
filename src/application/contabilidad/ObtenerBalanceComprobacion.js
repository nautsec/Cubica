export class ObtenerBalanceComprobacion {
  /**
   * @param {import('../../domain/contabilidad/ICuentaRepository.js').ICuentaRepository} cuentaRepo
   * @param {import('../../domain/contabilidad/IAsientoRepository.js').IAsientoRepository} asientoRepo
   */
  constructor(cuentaRepo, asientoRepo) {
    this.cuentaRepo = cuentaRepo;
    this.asientoRepo = asientoRepo;
  }

  /**
   * @returns {Promise<{ filas: object[], totalDebe: number, totalHaber: number }>}
   */
  async ejecutar() {
    const [cuentas, saldos] = await Promise.all([
      this.cuentaRepo.listar({ soloDetalle: true }),
      this.asientoRepo.obtenerSaldosPorCuenta(),
    ]);

    const filas = cuentas
      .map((cuenta) => {
        const s = saldos.find((x) => x.cuentaId === cuenta.id) ?? { sumaDebe: 0, sumaHaber: 0 };
        const esDeudor = cuenta.naturaleza() === 'deudor';
        const saldo = esDeudor ? s.sumaDebe - s.sumaHaber : s.sumaHaber - s.sumaDebe;
        return { cuenta, sumaDebe: s.sumaDebe, sumaHaber: s.sumaHaber, saldo };
      })
      .filter((f) => f.sumaDebe > 0 || f.sumaHaber > 0);

    const totalDebe = filas.reduce((s, f) => s + f.sumaDebe, 0);
    const totalHaber = filas.reduce((s, f) => s + f.sumaHaber, 0);

    return { filas, totalDebe, totalHaber };
  }
}
