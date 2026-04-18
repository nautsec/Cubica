import { Empresa } from '../../domain/admin/Empresa.js';

export class ObtenerEmpresa {
  /** @param {import('../../domain/admin/IEmpresaRepository.js').IEmpresaRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /** @returns {Promise<import('../../domain/admin/Empresa.js').Empresa|null>} */
  async ejecutar() {
    return this.repo.obtener();
  }
}
