import { PlantillaDocumento } from '../../domain/admin/PlantillaDocumento.js';

export class CrearPlantilla {
  /** @param {import('../../domain/admin/IPlantillaRepository.js').IPlantillaRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {{ tipo: string, nombre: string, contenidoEjs?: string, rutaOdt?: string, activa?: boolean }} dto
   * @returns {Promise<{ plantilla: import('../../domain/admin/PlantillaDocumento.js').PlantillaDocumento|null, errores: string[] }>}
   */
  async ejecutar(dto) {
    const plantilla = new PlantillaDocumento({
      tipo: dto.tipo,
      nombre: dto.nombre,
      contenidoEjs: dto.contenidoEjs ?? null,
      rutaOdt: dto.rutaOdt ?? null,
      esDefault: false,
      activa: dto.activa !== false,
    });

    const { valido, errores } = plantilla.validar();
    if (!valido) return { plantilla: null, errores };

    const creada = await this.repo.guardar(plantilla);
    return { plantilla: creada, errores: [] };
  }
}
