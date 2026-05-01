export class EliminarCliente {
  /**
   * @param {import('../../domain/clientes/IClienteRepository.js').IClienteRepository} repo
   * @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} facturaRepo
   * @param {import('../../domain/proyectos/IProyectoRepository.js').IProyectoRepository} proyectoRepo
   */
  constructor(repo, facturaRepo, proyectoRepo) {
    this.repo = repo;
    this.facturaRepo = facturaRepo;
    this.proyectoRepo = proyectoRepo;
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
      this.facturaRepo.contarPorClienteId(id),
      this.proyectoRepo.contarPorClienteId(id),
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
