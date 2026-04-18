import { Empresa } from '../../domain/admin/Empresa.js';

export class ActualizarEmpresa {
  /** @param {import('../../domain/admin/IEmpresaRepository.js').IEmpresaRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {Partial<import('../../domain/admin/Empresa.js').Empresa>} datos
   * @returns {Promise<{ empresa: import('../../domain/admin/Empresa.js').Empresa, errores: string[] }>}
   */
  async ejecutar(datos) {
    const empresa = new Empresa(datos);
    const { valido, errores } = empresa.validar();

    if (!valido) return { empresa: null, errores };

    const actualizada = await this.repo.actualizar(empresa);
    return { empresa: actualizada, errores: [] };
  }
}
