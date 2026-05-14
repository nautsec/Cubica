/**
 * Caso de uso: ObtenerEstadoResultados
 * Calcula ingresos, costos, gastos y resultado neto del periodo.
 * Usa la naturaleza de las cuentas:
 *   Ingresos  → tipo 'ingreso'  → saldo acreedor (sumaHaber - sumaDebe)
 *   Costos    → tipo 'costo'   → saldo deudor   (sumaDebe  - sumaHaber)
 *   Gastos    → tipo 'gasto'   → saldo deudor   (sumaDebe  - sumaHaber)
 */
export class ObtenerEstadoResultados {
  /**
   * @param {import('../../domain/contabilidad/ICuentaRepository.js').ICuentaRepository} cuentaRepo
   * @param {import('../../domain/contabilidad/IAsientoRepository.js').IAsientoRepository} asientoRepo
   */
  constructor(cuentaRepo, asientoRepo) {
    this.cuentaRepo = cuentaRepo;
    this.asientoRepo = asientoRepo;
  }

  /**
   * @param {{ periodo?: string }} params  periodo en formato YYYY-MM; si se omite, todos.
   * @returns {Promise<{
   *   ingresos: { cuenta: object, saldo: number }[],
   *   costos:   { cuenta: object, saldo: number }[],
   *   gastos:   { cuenta: object, saldo: number }[],
   *   totalIngresos: number,
   *   totalCostos:   number,
   *   totalGastos:   number,
   *   utilidadBruta: number,
   *   utilidadNeta:  number,
   *   periodo: string,
   * }>}
   */
  async ejecutar({ periodo } = {}) {
    const [cuentas, saldos] = await Promise.all([
      this.cuentaRepo.listar({ soloDetalle: true }),
      this.asientoRepo.obtenerSaldosPorCuenta({ periodo }),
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
          return { cuenta: c, saldo: Math.max(saldo, 0) };
        })
        .filter((f) => f.saldo > 0);

    const ingresos = agrupar('ingreso');
    const costos = agrupar('costo');
    const gastos = agrupar('gasto');

    const totalIngresos = ingresos.reduce((s, f) => s + f.saldo, 0);
    const totalCostos = costos.reduce((s, f) => s + f.saldo, 0);
    const totalGastos = gastos.reduce((s, f) => s + f.saldo, 0);
    const utilidadBruta = totalIngresos - totalCostos;
    const utilidadNeta = utilidadBruta - totalGastos;

    return {
      ingresos,
      costos,
      gastos,
      totalIngresos,
      totalCostos,
      totalGastos,
      utilidadBruta,
      utilidadNeta,
      periodo: periodo ?? 'Acumulado',
    };
  }
}
