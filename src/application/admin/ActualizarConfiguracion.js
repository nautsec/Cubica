import { Configuracion } from '../../domain/admin/Configuracion.js';

export class ActualizarConfiguracion {
  /** @param {import('../../domain/admin/IConfiguracionRepository.js').IConfiguracionRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * Actualiza múltiples claves de configuración, ignorando las de solo lectura.
   * @param {Record<string, string>} cambios  Mapa clave → nuevo valor
   * @returns {Promise<void>}
   */
  async ejecutar(cambios) {
    const entradas = Object.entries(cambios);

    for (const [clave, valor] of entradas) {
      if (Configuracion.esReadonly(clave)) continue;
      if (!clave.trim()) continue;
      await this.repo.actualizarClave(clave.trim(), String(valor ?? '').trim());
    }
  }
}
