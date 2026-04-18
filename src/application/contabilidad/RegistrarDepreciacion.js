/**
 * Caso de uso: RegistrarDepreciacion
 * Calcula y registra la cuota de depreciación mensual para un activo.
 * Regla: no puede registrarse una depreciación si ya existe para ese periodo.
 * Regla: no puede depreciarse un activo ya completamente depreciado.
 */
export class RegistrarDepreciacion {
  /**
   * @param {import('../../domain/contabilidad/IActivoFijoRepository.js').IActivoFijoRepository} activoRepo
   */
  constructor(activoRepo) {
    this.activoRepo = activoRepo;
  }

  /**
   * @param {{ activoId: number|string, periodo: string }} params  periodo YYYY-MM
   * @returns {Promise<{ cuota: number, nuevaDepreciacionAcumulada: number }>}
   */
  async ejecutar({ activoId, periodo }) {
    if (!periodo || !/^\d{4}-\d{2}$/.test(periodo)) {
      throw new Error('El periodo debe tener formato YYYY-MM.');
    }

    const id = Number(activoId);
    const activo = await this.activoRepo.buscarPorId(id);
    if (!activo) throw new Error('Activo fijo no encontrado.');

    if (activo.estaDepreciado) {
      throw new Error(`El activo "${activo.nombre}" ya está completamente depreciado.`);
    }

    const yaExiste = await this.activoRepo.existeDepreciacion(id, periodo);
    if (yaExiste) {
      throw new Error(`Ya existe una depreciación registrada para el periodo ${periodo}.`);
    }

    const cuota = activo.cuotaDepreciacionMensual();

    await this.activoRepo.guardarDepreciacion({
      activoId: id,
      periodo,
      cuota,
      metodo: activo.metodoDepreciacion,
    });

    return {
      cuota,
      nuevaDepreciacionAcumulada: activo.depreciacionAcumulada + cuota,
    };
  }
}
