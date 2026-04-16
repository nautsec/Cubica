export class ObtenerProyecto {
  /**
   * @param {import('../../domain/proyectos/IProyectoRepository.js').IProyectoRepository} proyectoRepo
   * @param {import('../../domain/proyectos/ITareaRepository.js').ITareaRepository} tareaRepo
   * @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} facturaRepo
   */
  constructor(proyectoRepo, tareaRepo, facturaRepo) {
    this.proyectoRepo = proyectoRepo;
    this.tareaRepo = tareaRepo;
    this.facturaRepo = facturaRepo;
  }

  /** @param {string|number} id */
  async ejecutar(id) {
    const proyecto = await this.proyectoRepo.buscarPorId(id);
    if (!proyecto) throw new Error(`Proyecto ${id} no encontrado.`);

    const tareas = await this.tareaRepo.listarPorProyecto(id);

    // Calcular costo de mano de obra: suma de horasReales × costoHora por tarea
    const costoManoObra = tareas.reduce((sum, t) => sum + t.costoTotal(), 0);

    // Resolver facturas vinculadas y calcular monto facturado
    let facturas = [];
    let montoFacturado = 0;
    if (proyecto.facturaIds.length > 0) {
      const resultados = await Promise.all(
        proyecto.facturaIds.map((fid) => this.facturaRepo.buscarPorId(fid)),
      );
      facturas = resultados.filter(Boolean);
      montoFacturado = facturas.reduce((sum, f) => sum + f.calcularTotal(), 0);
    }

    const { saldo, pctEjecucion } = proyecto.calcularSaldo(montoFacturado, costoManoObra);

    return {
      proyecto,
      tareas,
      facturas,
      financiero: {
        presupuesto: proyecto.presupuesto,
        montoFacturado,
        costoManoObra,
        costoReal: proyecto.costoReal,
        saldo,
        pctEjecucion,
      },
    };
  }
}

