import { IFacturaRepository } from '../../domain/facturacion/IFacturaRepository.js';
import { Factura } from '../../domain/facturacion/Factura.js';

/**
 * Repositorio en memoria — solo para desarrollo/demo, sin DB real.
 * Sustituir por SequelizeFacturaRepository en producción.
 */
export class InMemoryFacturaRepository extends IFacturaRepository {
  constructor() {
    super();
    this._store = new Map();
    this._seq = 1;
    this._seed();
  }

  _seed() {
    const facturas = [
      { id: 1, numero: 'F-2026-001', clienteId: 10, clienteNombre: 'Distribuidora Alfa S.A.', estado: 'pagado', fechaEmision: '2026-03-01', fechaVencimiento: '2026-03-31', items: [{ descripcion: 'Consultoría IT', cantidad: 10, precioUnitario: 1500 }] },
      { id: 2, numero: 'F-2026-002', clienteId: 11, clienteNombre: 'Comercial Beta Ltda.', estado: 'pendiente', fechaEmision: '2026-04-01', fechaVencimiento: '2026-04-30', items: [{ descripcion: 'Licencias software', cantidad: 5, precioUnitario: 3200 }] },
      { id: 3, numero: 'F-2026-003', clienteId: 12, clienteNombre: 'Importaciones Gamma', estado: 'vencido', fechaEmision: '2026-02-15', fechaVencimiento: '2026-03-15', items: [{ descripcion: 'Mantenimiento anual', cantidad: 1, precioUnitario: 8500 }] },
      { id: 4, numero: 'F-2026-004', clienteId: 13, clienteNombre: 'Servicios Delta Corp.', estado: 'pendiente', fechaEmision: '2026-04-05', fechaVencimiento: '2026-05-05', items: [{ descripcion: 'Desarrollo web', cantidad: 80, precioUnitario: 250 }, { descripcion: 'Diseño UX', cantidad: 20, precioUnitario: 180 }] },
      { id: 5, numero: 'F-2026-005', clienteId: 10, clienteNombre: 'Distribuidora Alfa S.A.', estado: 'pagado', fechaEmision: '2026-04-10', fechaVencimiento: '2026-04-25', items: [{ descripcion: 'Soporte técnico', cantidad: 5, precioUnitario: 900 }] },
      { id: 6, numero: 'F-2026-006', clienteId: 14, clienteNombre: 'Constructora Épsilon', estado: 'anulado', fechaEmision: '2026-04-12', fechaVencimiento: '2026-05-12', items: [{ descripcion: 'Instalación redes', cantidad: 1, precioUnitario: 12000 }] },
      { id: 7, numero: 'F-2026-007', clienteId: 15, clienteNombre: 'Logística Zeta S.A.', estado: 'pendiente', fechaEmision: '2026-04-14', fechaVencimiento: '2026-05-14', items: [{ descripcion: 'Capacitación staff', cantidad: 30, precioUnitario: 200 }] },
    ];
    for (const f of facturas) {
      this._store.set(f.id, new Factura(f));
      if (f.id >= this._seq) this._seq = f.id + 1;
    }
  }

  async guardar(factura) {
    if (!factura.id) factura.id = this._seq++;
    this._store.set(factura.id, factura);
    return factura;
  }

  async buscarPorId(id) {
    return this._store.get(Number(id)) ?? null;
  }

  async listar(filtros = {}) {
    let result = [...this._store.values()];
    if (filtros.estado) result = result.filter((f) => f.estado === filtros.estado);
    if (filtros.clienteId) result = result.filter((f) => f.clienteId === Number(filtros.clienteId));
    return result.sort((a, b) => b.id - a.id);
  }

  async eliminar(id) {
    this._store.delete(Number(id));
  }

  async contarTotal() {
    return this._store.size;
  }
}
