import { PlantillaDocumento } from '../../domain/admin/PlantillaDocumento.js';

export class ActualizarPlantilla {
  /** @param {import('../../domain/admin/IPlantillaRepository.js').IPlantillaRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {number} id
   * @param {{ tipo?: string, nombre?: string, contenidoEjs?: string, rutaOdt?: string, activa?: boolean }} dto
   * @returns {Promise<{ plantilla: import('../../domain/admin/PlantillaDocumento.js').PlantillaDocumento|null, errores: string[] }>}
   */
  async ejecutar(id, dto) {
    const existente = await this.repo.buscarPorId(id);
    if (!existente) return { plantilla: null, errores: ['Plantilla no encontrada.'] };

    const candidata = new PlantillaDocumento({
      ...existente,
      ...dto,
    });

    const { valido, errores } = candidata.validar();
    if (!valido) return { plantilla: null, errores };

    const actualizada = await this.repo.actualizar(id, {
      tipo: candidata.tipo,
      nombre: candidata.nombre,
      contenidoEjs: candidata.contenidoEjs,
      rutaOdt: candidata.rutaOdt,
      activa: candidata.activa,
    });

    return { plantilla: actualizada, errores: [] };
  }
}
