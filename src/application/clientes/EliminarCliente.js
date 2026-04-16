import FacturaModel from '../../infrastructure/database/models/FacturaModel.js';
import ProyectoModel from '../../infrastructure/database/models/ProyectoModel.js';

export class EliminarCliente {
  /** @param {import('../../domain/clientes/IClienteRepository.js').IClienteRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * Si el cliente tiene facturas o proyectos asociados, lo desactiva en lugar de eliminarlo.
   * @param {string|number} id
   * @returns {Promise<{ accion: 'eliminado'|'desactivado' }>}
   */
  async ejecutar(id) {
    const cliente = await this.repo.buscarPorId(id);
    if (!cliente) throw new Error('Cliente no encontrado');

    const [totalFacturas, totalProyectos] = await Promise.all([
      FacturaModel.count({ where: { clienteId: id } }),
      ProyectoModel.count({ where: { clienteId: id } }),
    ]);

    if (totalFacturas > 0 || totalProyectos > 0) {
      cliente.desactivar();
      await this.repo.guardar(cliente);
      return { accion: 'desactivado' };
    }

    await this.repo.eliminar(id);
    return { accion: 'eliminado' };
  }
}
