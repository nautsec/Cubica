import { Gasto } from '../../domain/gastos/Gasto.js';

export class CrearGasto {
  /** @param {import('../../domain/gastos/IGastoRepository.js').IGastoRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {{
   *   rutProveedor: string, nombreProveedor: string,
   *   tipoDte?: number, folio: number, fechaEmision: string,
   *   montoNeto: number, montoIva?: number, montoExento?: number, montoTotal: number,
   *   categoria?: string, descripcion?: string, proyectoId?: number, cuentaContableId?: number,
   * }} dto
   */
  async ejecutar(dto) {
    const gasto = new Gasto({
      ...dto,
      montoIva: dto.montoIva ?? Math.round(Number(dto.montoNeto) * 0.19),
      origen: 'manual',
    });
    return this.repo.guardar(gasto);
  }
}
