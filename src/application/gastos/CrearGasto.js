import { Gasto } from '../../domain/gastos/Gasto.js';

export class CrearGasto {
  /**
   * @param {import('../../domain/gastos/IGastoRepository.js').IGastoRepository} repo
   * @param {import('../../domain/proyectos/IProyectoRepository.js').IProyectoRepository} [proyectoRepo]
   */
  constructor(repo, proyectoRepo = null) {
    this.repo = repo;
    this.proyectoRepo = proyectoRepo;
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
      origen: dto.origen ?? 'manual',
    });
    const gastoGuardado = await this.repo.guardar(gasto);

    // Actualizar costoReal del proyecto vinculado (Brecha #3)
    if (dto.proyectoId && this.proyectoRepo) {
      const proyecto = await this.proyectoRepo.buscarPorId(dto.proyectoId);
      if (proyecto) {
        proyecto.costoReal = Math.round(proyecto.costoReal + gastoGuardado.montoTotal);
        await this.proyectoRepo.guardar(proyecto);
      }
    }

    return gastoGuardado;
  }
}
