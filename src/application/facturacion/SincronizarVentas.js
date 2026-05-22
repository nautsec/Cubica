import { Factura } from '../../domain/facturacion/Factura.js';

export class SincronizarVentas {
  /**
   * @param {import('../../domain/facturacion/IFacturaRepository.js').IFacturaRepository} repo
   */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {{
   *   periodo: string,
   *   plugin: import('../../infrastructure/plugins/IBillingPlugin.js').default
   * }} params
   */
  async ejecutar({ periodo, plugin }) {
    console.log(`[SincronizarVentas] Iniciando sincronización para el periodo ${periodo} con ${plugin.getNombre()}`);
    
    const rcv = await plugin.sincronizarRCV(periodo, 'ventas');
    
    if (!rcv.success) {
      throw new Error(`Error del plugin: ${rcv.error}`);
    }

    const externalDocs = rcv.documents || [];
    const facturasParaImportar = externalDocs.map(doc => {
      // Map Facto/Koywe internal IDs back to SII DTE types
      const typeMapping = { 2: 33, 37: 39, 16: 61, 17: 56, 32: 34, 41: 41 };
      const tipoDte = typeMapping[doc.header.document_type_id] || 33;

      // Split RUT and DV
      const [rutReceptor, dvReceptor] = (doc.header.receiver_tax_id_code || '').split('-');

      return new Factura({
        rutReceptor,
        dvReceptor,
        clienteNombre: doc.header.receiver_legal_name,
        tipoDte: tipoDte,
        folioDte: doc.header.document_number,
        fechaEmision: doc.header.issue_date,
        estado: 'pagada', // Por defecto asumimos emitidas/cerradas si vienen del SII
        items: (doc.details || []).map(item => ({
          descripcion: item.line_description,
          cantidad: item.quantity,
          precioUnitario: item.unit_price
        })),
        notas: `Sincronizado desde ${plugin.getNombre()}`,
      });
    });

    if (facturasParaImportar.length === 0) {
      return { insertados: 0, duplicados: 0, total: 0 };
    }

    const resultado = await this.repo.importarLote(facturasParaImportar);

    // Emitir eventos para automatización contable por cada factura nueva
    if (resultado.creados && resultado.creados.length > 0) {
      for (const nuevo of resultado.creados) {
        // Asumimos FACTURA_PAGADA para sincronización de ventas emitidas (cierre de ciclo)
        await eventBus.publish('FACTURA_PAGADA', nuevo).catch(e => 
          console.error(`[SincronizarVentas] Error gatillando contabilidad para factura ${nuevo.numero}:`, e.message)
        );
      }
    }

    return {
      insertados: resultado.insertados,
      duplicados: resultado.duplicados,
      total: externalDocs.length
    };
  }
}
