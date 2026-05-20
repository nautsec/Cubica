export class ObtenerProyecto {
  /**
   * @param {import('../../domain/proyectos/IProyectoRepository.js').IProyectoRepository} proyectoRepo
   * @param {import('../../domain/proyectos/ITareaRepository.js').ITareaRepository} tareaRepo
   * @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} facturaRepo
   * @param {import('../../domain/gastos/IGastoRepository.js').IGastoRepository} [gastoRepo]
   */
  constructor(proyectoRepo, tareaRepo, facturaRepo, gastoRepo = null) {
    this.proyectoRepo = proyectoRepo;
    this.tareaRepo = tareaRepo;
    this.facturaRepo = facturaRepo;
    this.gastoRepo = gastoRepo;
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

    // Sumar gastos reales vinculados al proyecto (Brecha #4)
    let gastos = [];
    let costoGastos = 0;
    if (this.gastoRepo) {
      gastos = await this.gastoRepo.listar({ proyectoId: Number(id) });
      costoGastos = gastos.reduce((sum, g) => sum + g.montoTotal, 0);
    }

    // costoReal = gastos reales de BD + mano de obra de tareas
    const costoRealTotal = costoGastos + costoManoObra;
    const { saldo, pctEjecucion } = proyecto.calcularSaldo(montoFacturado, costoManoObra, costoGastos);

    return {
      proyecto,
      tareas,
      facturas,
      gastos,
      financiero: {
        presupuesto: proyecto.presupuesto,
        montoFacturado,
        costoManoObra,
        costoGastos,
        costoReal: costoRealTotal,
        saldo,
        pctEjecucion,
      },
    };
  }
}

