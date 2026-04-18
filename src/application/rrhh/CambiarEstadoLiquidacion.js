export class CambiarEstadoLiquidacion {
  /** @param {import('../../domain/rrhh/ILiquidacionRepository.js').ILiquidacionRepository} liquidacionRepo */
  constructor(liquidacionRepo) {
    this.liquidacionRepo = liquidacionRepo;
  }

  async ejecutar(id, nuevoEstado, { fechaPago } = {}) {
    const liq = await this.liquidacionRepo.buscarPorId(id);
    if (!liq) throw new Error(`Liquidación con id ${id} no encontrada`);

    liq.cambiarEstado(nuevoEstado); // valida transición en dominio
    if (nuevoEstado === 'pagada' && fechaPago) liq.fechaPago = fechaPago;

    return this.liquidacionRepo.guardar(liq);
  }
}
