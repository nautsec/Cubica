/**
 * Caso de uso: ObtenerCuentasPorPagar
 * Lista los gastos pendientes de pago a proveedores.
 * Considera estadoRcv 'REGISTRO' y 'PENDIENTE' como deuda vigente.
 */
export class ObtenerCuentasPorPagar {
  /**
   * @param {import('../../domain/gastos/IGastoRepository.js').IGastoRepository} gastoRepo
   */
  constructor(gastoRepo) {
    this.gastoRepo = gastoRepo;
  }

  /**
   * @returns {Promise<{
   *   gastos:         object[],
   *   totalDeuda:     number,
   *   totalVencido:   number,
   *   totalPorVencer: number,
   * }>}
   */
  async ejecutar() {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const [registros, pendientes] = await Promise.all([
      this.gastoRepo.listar({ estadoRcv: 'REGISTRO' }),
      this.gastoRepo.listar({ estadoRcv: 'PENDIENTE' }),
    ]);

    const todos = [...registros, ...pendientes].map((g) => {
      // Sin fecha de vencimiento explícita se estima 30 días desde emisión
      const fechaEmision = new Date(g.fechaEmision);
      const fechaVenc = new Date(fechaEmision.getTime() + 30 * 86_400_000);
      const diasRestantes = Math.ceil((fechaVenc - hoy) / 86_400_000);
      return { ...g, fechaVencimientoEstimada: fechaVenc, diasRestantes, estaVencido: diasRestantes < 0 };
    });

    todos.sort((a, b) => a.diasRestantes - b.diasRestantes);

    const totalDeuda = todos.reduce((s, g) => s + (g.montoTotal ?? 0), 0);
    const totalVencido = todos.filter((g) => g.estaVencido).reduce((s, g) => s + (g.montoTotal ?? 0), 0);
    const totalPorVencer = totalDeuda - totalVencido;

    return { gastos: todos, totalDeuda, totalVencido, totalPorVencer };
  }
}
