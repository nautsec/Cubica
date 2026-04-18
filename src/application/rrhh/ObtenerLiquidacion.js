export class ObtenerLiquidacion {
  /** @param {import('../../domain/rrhh/ILiquidacionRepository.js').ILiquidacionRepository} liquidacionRepo */
  constructor(liquidacionRepo) {
    this.liquidacionRepo = liquidacionRepo;
  }

  async ejecutar(id) {
    const liq = await this.liquidacionRepo.buscarPorId(id);
    if (!liq) throw new Error(`Liquidación con id ${id} no encontrada`);
    return liq;
  }
}
