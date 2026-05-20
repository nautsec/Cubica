import { Gasto } from '../../domain/gastos/Gasto.js';
import { eventBus } from '../../infrastructure/events/EventBus.js';
import sequelize from '../../infrastructure/database/connection.js';

export class CambiarEstadoOrdenCompra {
  /**
   * @param {import('../../domain/gastos/IOrdenCompraRepository.js').IOrdenCompraRepository} ordenRepo
   * @param {import('../../domain/gastos/IGastoRepository.js').IGastoRepository} gastoRepo
   * @param {import('../../domain/inventario/IProductoRepository.js').IProductoRepository} productoRepo
   * @param {import('../../domain/inventario/IMovimientoRepository.js').IMovimientoRepository} movimientoRepo
   */
  constructor(ordenRepo, gastoRepo = null, productoRepo = null, movimientoRepo = null) {
    this.ordenRepo = ordenRepo;
    this.gastoRepo = gastoRepo;
    this.productoRepo = productoRepo;
    this.movimientoRepo = movimientoRepo;
  }

  async ejecutar(id, nuevoEstado) {
    return sequelize.transaction(async (t) => {
      const orden = await this.ordenRepo.buscarPorId(id, t);
      if (!orden) throw new Error(`Orden de compra con id ${id} no encontrada`);

      orden.cambiarEstado(nuevoEstado); // valida la transición en el dominio
      await this.ordenRepo.guardar(orden, t);

      // Al recepcionar completamente la OC, generar Gasto, mover stock y notificar
      if (nuevoEstado === 'recibida') {
        await this.#procesarRecepcion(orden, t);
        // Publicar evento para integraciones externas o auditoría (EDA v2)
        await eventBus.publish('ORDEN_COMPRA_RECIBIDA', orden);
      }

      return orden;
    });
  }

  /**
   * Genera un Gasto y registra entradas de inventario (solo líneas con productoId)
   * cuando la OC es marcada como recibida.
   * @param {import('../../domain/gastos/OrdenCompra.js').OrdenCompra} orden
   * @param {any} t Transacción de Sequelize
   */
  async #procesarRecepcion(orden, t) {
    // ── 1. Gasto automático (pasivo contable) ──────────────────────────────
    if (this.gastoRepo) {
      const gasto = new Gasto({
        rutProveedor: '',           // La OC no almacena RUT; se deja vacío para edición posterior
        nombreProveedor: `OC-${String(orden.numero).padStart(4, '0')}`,
        tipoDte: 33,
        folio: orden.numero,
        fechaEmision: new Date().toISOString().slice(0, 10),
        montoNeto: orden.montoNeto,
        montoIva: orden.montoIva,
        montoExento: 0,
        montoTotal: orden.montoTotal,
        categoria: 'compra',
        descripcion: orden.descripcion ?? `Recepción OC-${String(orden.numero).padStart(4, '0')}`,
        proyectoId: orden.proyectoId ?? null,
        origen: 'orden_compra',
      });
      const gastoGuardado = await this.gastoRepo.guardar(gasto, t);
      await eventBus.publish('GASTO_REGISTRADO', gastoGuardado);
    }

    // ── 2. Movimientos de entrada en inventario (solo líneas con productoId) ─
    if (this.productoRepo && this.movimientoRepo) {
      const lineasConProducto = orden.lineas.filter((l) => l.productoId != null);
      for (const linea of lineasConProducto) {
        const producto = await this.productoRepo.buscarPorId(linea.productoId, t);
        if (!producto) continue;

        const stockAnterior = producto.stockActual;
        producto.stockActual = stockAnterior + linea.cantidad;
        await this.productoRepo.guardar(producto, t);

        const { MovimientoStock } = await import('../../domain/inventario/MovimientoStock.js');
        const movimiento = new MovimientoStock({
          productoId: producto.id,
          tipo: 'entrada',
          cantidad: linea.cantidad,
          stockAnterior,
          stockResultante: producto.stockActual,
          motivo: 'recepcion_oc',
          referencia: `OC-${String(orden.numero).padStart(4, '0')}`,
          proyectoId: orden.proyectoId ?? null,
          gastoId: null,
          facturaId: null,
        });
        await this.movimientoRepo.guardar(movimiento, t);
      }
    }
  }
}
