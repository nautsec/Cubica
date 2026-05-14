import { Gasto } from '../../domain/gastos/Gasto.js';
import { eventBus } from '../../infrastructure/events/EventBus.js';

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
    const guardado = await this.repo.guardar(gasto);

    // Emitir evento para automatización contable
    await eventBus.publish('GASTO_REGISTRADO', guardado);

    return guardado;
  }
}
