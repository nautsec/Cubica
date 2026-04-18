import { ActivoFijo } from '../../domain/contabilidad/ActivoFijo.js';

export class CrearActivoFijo {
  /**
   * @param {import('../../domain/contabilidad/IActivoFijoRepository.js').IActivoFijoRepository} activoRepo
   */
  constructor(activoRepo) {
    this.activoRepo = activoRepo;
  }

  /**
   * @param {{
   *   nombre: string, descripcion?: string, categoria?: string,
   *   valorCompra: number|string, valorResidual?: number|string,
   *   fechaAdquisicion: string, vidaUtilMeses: number|string,
   *   metodoDepreciacion?: string,
   * }} datos
   * @returns {Promise<import('../../domain/contabilidad/ActivoFijo.js').ActivoFijo>}
   */
  async ejecutar(datos) {
    const activo = new ActivoFijo({
      nombre: String(datos.nombre).trim(),
      descripcion: datos.descripcion ?? null,
      categoria: datos.categoria ?? null,
      valorCompra: Number(datos.valorCompra),
      valorResidual: Number(datos.valorResidual ?? 0),
      fechaAdquisicion: datos.fechaAdquisicion,
      vidaUtilMeses: Number(datos.vidaUtilMeses),
      metodoDepreciacion: datos.metodoDepreciacion ?? 'lineal',
    });

    activo.validar();
    return this.activoRepo.guardar(activo);
  }
}
