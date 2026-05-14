/**
 * Caso de uso: ObtenerBalanceGeneral
 * Presenta el estado patrimonial: Activos = Pasivos + Patrimonio.
 * Clasifica por tipo de cuenta SII Chile.
 */
export class ObtenerBalanceGeneral {
  /**
   * @param {import('../../domain/contabilidad/ICuentaRepository.js').ICuentaRepository} cuentaRepo
   * @param {import('../../domain/contabilidad/IAsientoRepository.js').IAsientoRepository} asientoRepo
   */
  constructor(cuentaRepo, asientoRepo) {
    this.cuentaRepo = cuentaRepo;
    this.asientoRepo = asientoRepo;
  }

  /**
   * @returns {Promise<{
   *   activos:        { cuenta: object, saldo: number }[],
   *   pasivos:        { cuenta: object, saldo: number }[],
   *   patrimonio:     { cuenta: object, saldo: number }[],
   *   totalActivos:   number,
   *   totalPasivos:   number,
   *   totalPatrimonio: number,
   *   cuadra:         boolean,
   * }>}
   */
  async ejecutar() {
    const [cuentas, saldos] = await Promise.all([
      this.cuentaRepo.listar({ soloDetalle: true }),
      this.asientoRepo.obtenerSaldosPorCuenta(),
    ]);

    const porCuenta = new Map(saldos.map((s) => [s.cuentaId, s]));

    const agrupar = (tipo) =>
      cuentas
        .filter((c) => c.tipo === tipo)
        .map((c) => {
          const s = porCuenta.get(c.id) ?? { sumaDebe: 0, sumaHaber: 0 };
          // Saldo según naturaleza: Deudora (Debe-Haber) o Acreedora (Haber-Debe)
          const saldo =
            c.naturaleza() === 'deudor'
              ? s.sumaDebe - s.sumaHaber
              : s.sumaHaber - s.sumaDebe;
          return { cuenta: c, saldo };
        })
        .filter((f) => Math.abs(f.saldo) > 0);

    const activos = agrupar('activo');
    const pasivos = agrupar('pasivo');
    const patrimonio = agrupar('patrimonio');

    const totalActivos = activos.reduce((s, f) => s + f.saldo, 0);
    const totalPasivos = pasivos.reduce((s, f) => s + f.saldo, 0);
    const totalPatrimonio = patrimonio.reduce((s, f) => s + f.saldo, 0);

    const diferencia = Math.abs(totalActivos - (totalPasivos + totalPatrimonio));
    const cuadra = diferencia < 1;

    return {
      activos,
      pasivos,
      patrimonio,
      totalActivos,
      totalPasivos,
      totalPatrimonio,
      cuadra,
    };
  }
}
