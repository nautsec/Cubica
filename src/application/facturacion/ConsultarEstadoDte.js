import { SiiDteService } from '../../infrastructure/services/SiiDteService.js';

/**
 * ConsultarEstadoDte
 *
 * Caso de uso: consulta el estado de un DTE al WS QueryEstDte.jws del SII
 * y persiste el resultado en la factura correspondiente.
 *
 * Requiere que la factura tenga: tipoDte, folioDte, rutReceptor, dvReceptor.
 * Los datos de la empresa emisora (RUT, DV) se reciben como configuración.
 */
export class ConsultarEstadoDte {
  /**
   * @param {import('../facturacion/IFacturaRepository.js' + '').IFacturaRepository} repo
   * @param {{ rutEmisor: string, dvEmisor: string, token: string, produccion?: boolean }} config
   */
  constructor(repo, config) {
    this.repo = repo;
    this.config = config;
    this.siiService = new SiiDteService({ produccion: config.produccion ?? false });
  }

  /**
   * @param {string|number} facturaId
   * @returns {Promise<{ factura: object, resultado: import('../../infrastructure/services/SiiDteService.js').EstadoDteResult }>}
   */
  async ejecutar(facturaId) {
    const factura = await this.repo.buscarPorId(facturaId);
    if (!factura) throw new Error(`Factura ${facturaId} no encontrada.`);

    if (!factura.folioDte) throw new Error('La factura no tiene folio DTE asignado. Configure el folio antes de consultar al SII.');
    if (!factura.rutReceptor || !factura.dvReceptor) throw new Error('La factura no tiene RUT del receptor configurado.');

    const montoTotal = Math.round(factura.calcularTotal());

    const resultado = await this.siiService.consultarEstado({
      rutConsultante: this.config.rutEmisor,
      dvConsultante: this.config.dvEmisor,
      rutCompania: this.config.rutEmisor,
      dvCompania: this.config.dvEmisor,
      rutReceptor: factura.rutReceptor,
      dvReceptor: factura.dvReceptor,
      tipoDte: factura.tipoDte,
      folioDte: factura.folioDte,
      fechaEmision: factura.fechaEmision,
      montoDte: montoTotal,
      token: this.config.token,
    });

    // Persistir resultado en la factura
    const facturaActualizada = await this.repo.guardar(
      Object.assign(factura, {
        estadoDte: resultado.estado,
        glosaEstadoDte: resultado.glosaErr || resultado.glosa,
        errCodeDte: resultado.errCode,
        fechaConsultaDte: new Date(),
      }),
    );

    return { factura: facturaActualizada, resultado };
  }
}
