/**
 * @interface IBillingPlugin
 * @description Contract for billing plugins that handle DTE emission and synchronization.
 */
class IBillingPlugin {
  /**
   * Emits a DTE (Electronic Tax Document).
   * @param {Object} documento - The document data to emit.
   * @returns {Promise<Object>} The emission result.
   */
  async emitirDTE(documento) {
    throw new Error('Method emitirDTE() must be implemented');
  }

  /**
   * Consults the status of a DTE.
   * @param {string|number} folio - The document folio.
   * @param {string|number} tipoDte - The DTE type code.
   * @returns {Promise<Object>} The DTE status.
   */
  async consultarEstado(folio, tipoDte) {
    throw new Error('Method consultarEstado() must be implemented');
  }

  /**
   * Obtains the PDF for a DTE.
   * @param {string|number} folio - The document folio.
   * @param {string|number} tipoDte - The DTE type code.
   * @returns {Promise<Buffer|string>} The PDF content or a link.
   */
  async obtenerPdf(folio, tipoDte) {
    throw new Error('Method obtenerPdf() must be implemented');
  }

  /**
   * Synchronizes the RCV (Registro de Compras y Ventas) for a period.
   * @param {string} periodo - The period (e.g., '2024-05').
   * @param {'ventas'|'compras'} [tipo] - Type of documents to synchronize.
   * @returns {Promise<Object>} Synchronization results.
   */
  async sincronizarRCV(periodo, tipo = 'ventas') {
    throw new Error('Method sincronizarRCV() must be implemented');
  }

  /**
   * Emits a Guía de Despacho (DTE 52).
   * @param {Object} guia - The guide data to emit.
   * @returns {Promise<Object>} The emission result.
   */
  async emitirGuiaDespacho(guia) {
    throw new Error('Method emitirGuiaDespacho() must be implemented');
  }

  /**
   * Returns the unique name of the plugin.
   * @returns {string}
   */
  getNombre() {
    throw new Error('Method getNombre() must be implemented');
  }
}

export default IBillingPlugin;
