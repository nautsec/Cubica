export class ListarLiquidaciones {
  /** @param {import('../../domain/rrhh/ILiquidacionRepository.js').ILiquidacionRepository} liquidacionRepo */
  constructor(liquidacionRepo) {
    this.liquidacionRepo = liquidacionRepo;
  }

  async ejecutar(filtros = {}) {
    return this.liquidacionRepo.listar(filtros);
  }
}
