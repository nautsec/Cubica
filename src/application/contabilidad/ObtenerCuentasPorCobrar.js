/**
 * Caso de uso: ObtenerCuentasPorCobrar
 * Lista las facturas pendientes y vencidas agrupando por cliente.
 * Integra directamente el repositorio de facturas (inyección).
 */
export class ObtenerCuentasPorCobrar {
  /**
   * @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} facturaRepo
   */
  constructor(facturaRepo) {
    this.facturaRepo = facturaRepo;
  }

  /**
   * @returns {Promise<{
   *   facturas:         object[],
   *   totalPendiente:   number,
   *   totalVencido:     number,
   *   totalDeuda:       number,
   *   cantidadPendiente: number,
   *   cantidadVencida:  number,
   * }>}
   */
  async ejecutar() {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const [pendientes, vencidas] = await Promise.all([
      this.facturaRepo.listar({ estado: 'pendiente' }),
      this.facturaRepo.listar({ estado: 'vencido' }),
    ]);

    const todas = [...pendientes, ...vencidas].map((f) => {
      const venc = new Date(f.fechaVencimiento);
      const diasRestantes = Math.ceil((venc - hoy) / 86_400_000);
      return { ...f, diasRestantes, estaVencida: f.estado === 'vencido' || diasRestantes < 0 };
    });

    todas.sort((a, b) => a.diasRestantes - b.diasRestantes);

    const calcTotal = (arr) =>
      arr.reduce((s, f) => s + (typeof f.calcularTotal === 'function' ? f.calcularTotal() : 0), 0);

    const totalPendiente = calcTotal(pendientes);
    const totalVencido = calcTotal(vencidas);

    return {
      facturas: todas,
      totalPendiente,
      totalVencido,
      totalDeuda: totalPendiente + totalVencido,
      cantidadPendiente: pendientes.length,
      cantidadVencida: vencidas.length,
    };
  }
}
