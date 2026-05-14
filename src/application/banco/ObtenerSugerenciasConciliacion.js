/**
 * Caso de Uso: ObtenerSugerenciasConciliacion
 *
 * Algoritmo de "Smart Matching" que busca candidatos para conciliar un movimiento bancario.
 * Criterios:
 *   1. Monto exacto (Total de Factura o Gasto === Monto de Movimiento).
 *   2. RUT presente en descripción del movimiento.
 *   3. Nombre de cliente/proveedor presente en descripción.
 */
export class ObtenerSugerenciasConciliacion {
  /**
   * @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} facturaRepo
   * @param {import('../../domain/gastos/IGastoRepository.js').IGastoRepository} gastoRepo
   */
  constructor(facturaRepo, gastoRepo) {
    this.facturaRepo = facturaRepo;
    this.gastoRepo = gastoRepo;
  }

  /**
   * @param {import('../../domain/banco/MovimientoBancario.js').MovimientoBancario} movimiento
   * @returns {Promise<{ facturas: any[], gastos: any[] }>}
   */
  async ejecutar(movimiento) {
    if (movimiento.conciliado) return { facturas: [], gastos: [] };

    const montoMovimiento = movimiento.monto;
    const sugerencias = { facturas: [], gastos: [] };

    if (movimiento.tipo === 'abono') {
      // Buscar en Facturas Pendientes
      const pendientes = await this.facturaRepo.listar({ estado: 'pendiente' });
      
      for (const f of pendientes) {
        const totalFactura = f.calcularTotal();
        if (totalFactura === montoMovimiento) {
          const confianza = this.#calcularConfianza(movimiento.descripcion, f.rutReceptor, f.clienteNombre);
          sugerencias.facturas.push({ 
            id: f.id, 
            numero: f.numero, 
            cliente: f.clienteNombre, 
            monto: totalFactura,
            confianza 
          });
        }
      }
    } else {
      // Buscar en Gastos (Asumimos que todos son candidatos si no están conciliados aún)
      // Nota: En un sistema real, filtraríamos gastos "por pagar".
      const gastos = await this.gastoRepo.listar({});
      
      for (const g of gastos) {
        if (g.montoTotal === montoMovimiento) {
          const confianza = this.#calcularConfianza(movimiento.descripcion, g.rutProveedor, g.nombreProveedor);
          sugerencias.gastos.push({ 
            id: g.id, 
            folio: g.folio, 
            proveedor: g.nombreProveedor, 
            monto: g.montoTotal,
            confianza 
          });
        }
      }
    }

    // Ordenar por confianza (Alta primero)
    sugerencias.facturas.sort((a, b) => b.confianza.nivel - a.confianza.nivel);
    sugerencias.gastos.sort((a, b) => b.confianza.nivel - a.confianza.nivel);

    return sugerencias;
  }

  /**
   * Calcula el nivel de confianza del match.
   * @param {string} desc - Descripción del movimiento bancario
   * @param {string} rut - RUT del documento
   * @param {string} nombre - Nombre del cliente/proveedor
   */
  #calcularConfianza(desc, rut, nombre) {
    const d = desc.toLowerCase();
    const r = (rut || '').replace(/\./g, '').replace(/-/g, '').toLowerCase();
    const n = (nombre || '').toLowerCase();

    // 1. Match por RUT (Alta confianza)
    if (r && d.includes(r)) {
      return { nivel: 3, etiqueta: 'Alta (RUT coincidente)' };
    }

    // 2. Match por Nombre (Confianza media-alta)
    if (n && d.includes(n)) {
      return { nivel: 2, etiqueta: 'Media-Alta (Nombre coincidente)' };
    }

    // 3. Match solo por monto (Confianza media)
    return { nivel: 1, etiqueta: 'Media (Solo por monto)' };
  }
}
