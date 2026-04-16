export class ObtenerCliente {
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
   * @param {string|number} id
   * @returns {Promise<{ cliente: import('../../domain/clientes/Cliente.js').Cliente, facturas: object[], proyectos: import('../../domain/proyectos/Proyecto.js').Proyecto[] }>}
   */
  async ejecutar(id) {
    const cliente = await this.repo.buscarPorId(id);
    if (!cliente) return null;

    const [facturas, proyectos] = await Promise.all([
      this.facturaRepo.listar({ clienteId: Number(id) }),
      this.proyectoRepo.listar({ clienteId: Number(id) }),
    ]);

    return {
      cliente,
      // Se añade totalCLP pre-calculado para evitar lógica de negocio en la vista
      facturas: facturas.map((f) => ({ ...f, totalCLP: Math.round(f.calcularTotal()) })),
      proyectos,
    };
  }
}
