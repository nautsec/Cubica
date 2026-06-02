import { eventBus } from '../../infrastructure/events/EventBus.js';

export class SincronizarPagosFacturas {
  /**
   * @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} repo
   */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {{
   *   mes: number,
   *   anio: number,
   *   plugin: import('../../infrastructure/plugins/IBillingPlugin.js').default
   * }} params
   */
  async ejecutar({ mes, anio, plugin }) {
    console.log(`[SincronizarPagosFacturas] Buscando facturas pendientes para ${mes}/${anio}`);
    
    // 1. Listar facturas locales pendientes en ese periodo
    const facturas = await this.repo.listar({ mes, anio, estado: 'pendiente' });
    const facturasLegales = facturas.filter(f => !!f.folioDte);

    let actualizadas = 0;
    let errores = 0;

    for (const f of facturasLegales) {
      try {
        // En Koywe V1 necesitamos el document_id (que guardamos en la v3.0.0+)
        // Si no tenemos documentoId (facturas viejas), usamos consultarEstado que busca por folio
        let isPaid = false;

        if (f.documentoId) {
            const res = await plugin.consultarPagos(f.documentoId);
            if (res.success && res.isPaid) isPaid = true;
        } else {
            const status = await plugin.consultarEstado(f.folioDte, f.tipoDte);
            // document_status 2 = Aceptado/Pagado (dependiendo de la config de Facto)
            if (status.status === 2 || status.raw?.totals?.balance <= 0) isPaid = true;
        }

        if (isPaid) {
          f.estado = 'pagado';
          await this.repo.guardar(f);
          
          // 2. Publicar evento para contabilidad (asiento automático)
          await eventBus.publish('FACTURA_PAGADA', f);
          actualizadas++;
          console.log(`   Factura #${f.numero} (Folio ${f.folioDte}) marcada como PAGADA.`);
        }
      } catch (err) {
        console.error(`   Error sincronizando pago de factura ${f.numero}:`, err.message);
        errores++;
      }
    }

    return {
      totalProcesadas: facturasLegales.length,
      actualizadas,
      errores
    };
  }
}
