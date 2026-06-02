import { Gasto } from '../../domain/gastos/Gasto.js';
import { eventBus } from '../../infrastructure/events/EventBus.js';

export class SincronizarGastos {
  /**
   * @param {import('../../domain/gastos/IGastoRepository.js').IGastoRepository} repo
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
    console.log(`[SincronizarGastos] Iniciando sincronización para el periodo ${periodo} con ${plugin.getNombre()}`);
    
    const rcv = await plugin.sincronizarRCV(periodo, 'compras');
    
    if (!rcv.success) {
      throw new Error(`Error del plugin: ${rcv.error}`);
    }

    const externalDocs = rcv.documents || [];
    const gastosParaImportar = externalDocs.map(doc => {
      // Map Facto/Koywe internal IDs back to SII DTE types
      // Koywe V1: 2=33, 37=39, 16=61, 17=56, 32=34, 41=41
      const typeMapping = { 2: 33, 37: 39, 16: 61, 17: 56, 32: 34, 41: 41 };
      const tipoDte = typeMapping[doc.header.document_type_id] || 33;

      return new Gasto({
        rutProveedor: doc.header.issuer_tax_id_code,
        nombreProveedor: doc.header.issuer_legal_name,
        tipoDte: tipoDte,
        folio: doc.header.document_number,
        fechaEmision: doc.header.issue_date,
        montoNeto: doc.totals.net_amount,
        montoIva: doc.totals.taxes_amount,
        montoTotal: doc.totals.total_amount,
        montoExento: doc.totals.exempt_amount || 0,
        origen: 'sii_rcv',
        periodoRcv: periodo.replace('-', ''), // Formato AAAAMM
        estadoRcv: 'REGISTRO',
        descripcion: `Sincronizado desde ${plugin.getNombre()}`,
        documentoId: doc.document_id,
      });
    });

    if (gastosParaImportar.length === 0) {
      return { insertados: 0, duplicados: 0, total: 0 };
    }

    const resultado = await this.repo.importarLote(gastosParaImportar);

    // Emitir eventos para automatización contable por cada gasto nuevo
    if (resultado.creados && resultado.creados.length > 0) {
      for (const nuevo of resultado.creados) {
        await eventBus.publish('GASTO_REGISTRADO', nuevo).catch(e => 
          console.error(`[SincronizarGastos] Error gatillando contabilidad para gasto ${nuevo.folio}:`, e.message)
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
