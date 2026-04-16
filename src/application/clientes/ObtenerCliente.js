import FacturaModel from '../../infrastructure/database/models/FacturaModel.js';
import ProyectoModel from '../../infrastructure/database/models/ProyectoModel.js';

export class ObtenerCliente {
  /** @param {import('../../domain/clientes/IClienteRepository.js').IClienteRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {string|number} id
   * @returns {Promise<{ cliente: import('../../domain/clientes/Cliente.js').Cliente, facturas: object[], proyectos: object[] }>}
   */
  async ejecutar(id) {
    const cliente = await this.repo.buscarPorId(id);
    if (!cliente) return null;

    const [facturas, proyectos] = await Promise.all([
      FacturaModel.findAll({ where: { clienteId: id }, order: [['createdAt', 'DESC']] }),
      ProyectoModel.findAll({ where: { clienteId: id }, order: [['createdAt', 'DESC']] }),
    ]);

    return {
      cliente,
      facturas: facturas.map((f) => f.toJSON()),
      proyectos: proyectos.map((p) => p.toJSON()),
    };
  }
}
