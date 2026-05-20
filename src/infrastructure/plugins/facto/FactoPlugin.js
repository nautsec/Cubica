import IBillingPlugin from '../IBillingPlugin.js';

/**
 * Implementation of IBillingPlugin for Facto (Koywe).
 * API Documentation: https://api-billing.koywe.com/V1/
 */
export class FactoPlugin extends IBillingPlugin {
  #apiKey;
  #baseUrl;
  #token;
  #tokenExpiry;

  constructor(options = {}) {
    super();
    this.#apiKey = options.apiKey;
    this.#baseUrl = options.baseUrl || 'https://api-billing.koywe.com/V1/';
    this.#token = null;
    this.#tokenExpiry = null;
  }

  /**
   * Authenticates with Koywe API and retrieves a JWT token.
   * @private
   */
  async #ensureAuthenticated() {
    const now = Math.floor(Date.now() / 1000);
    if (this.#token && this.#tokenExpiry && this.#tokenExpiry > now + 60) {
      return;
    }

    try {
      const response = await fetch(`${this.#baseUrl}auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          api_key: this.#apiKey,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Auth failed: ${response.statusText} ${JSON.stringify(errorData)}`);
      }

      const data = await response.json();
      this.#token = data.access_token;
      
      // Assuming the token has an expiry or we set a default
      // If the API returns expires_in, use it. Otherwise, default to 1 hour.
      const expiresIn = data.expires_in || 3600;
      this.#tokenExpiry = now + expiresIn;
    } catch (error) {
      console.error('FactoPlugin Authentication Error:', error);
      throw error;
    }
  }

  /**
   * Helper to make authenticated requests.
   * @private
   */
  async #request(endpoint, options = {}) {
    await this.#ensureAuthenticated();

    const url = `${this.#baseUrl}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.#token}`,
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Request to ${endpoint} failed: ${response.statusText} ${JSON.stringify(errorData)}`);
    }

    return response.json();
  }

  /**
   * Emits a DTE (Electronic Tax Document).
   * @param {Object} documento - The document data to emit (Factura/Boleta domain entity).
   * @returns {Promise<Object>} The emission result.
   */
  async emitirDTE(documento) {
    // Map Cubica Factura entity to Facto JSON format
    const factoDocument = {
      header: {
        dte_type: documento.tipoDte,
        // In Facto, issuer_id is usually handled by the account/api_key context
        // but we can include it if needed.
        receiver_id: `${documento.rutReceptor}-${documento.dvReceptor}`,
        date: documento.fechaEmision,
      },
      items: (documento.items || []).map(item => ({
        name: item.descripcion || item.nombre || 'Producto/Servicio',
        quantity: item.cantidad,
        price: item.precioUnitario,
        tax_id: 1, // 1 is standard IVA 19% in Facto
      })),
    };

    try {
      const result = await this.#request('documents', {
        method: 'POST',
        body: JSON.stringify(factoDocument),
      });

      return {
        success: true,
        folio: result.folio,
        dte_type: result.dte_type,
        id: result.id, // Internal Facto ID
        raw: result,
      };
    } catch (error) {
      console.error('FactoPlugin emitirDTE error:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Consults the status of a DTE.
   * @param {string|number} folio - The document folio.
   * @param {string|number} tipoDte - The DTE type code.
   * @returns {Promise<Object>} The DTE status.
   */
  async consultarEstado(folio, tipoDte) {
    try {
      const result = await this.#request(`documents?folio=${folio}&type=${tipoDte}`);
      const doc = Array.isArray(result) ? result[0] : result;
      
      if (!doc) {
        throw new Error(`Document with folio ${folio} and type ${tipoDte} not found.`);
      }

      return {
        status: doc.status,
        sii_status: doc.sii_status,
        raw: doc,
      };
    } catch (error) {
      console.error('FactoPlugin consultarEstado error:', error);
      throw error;
    }
  }

  /**
   * Obtains the PDF for a DTE.
   * @param {string|number} folio - The document folio.
   * @param {string|number} tipoDte - The DTE type code.
   * @returns {Promise<string>} The PDF URL.
   */
  async obtenerPdf(folio, tipoDte) {
    try {
      const status = await this.consultarEstado(folio, tipoDte);
      const docId = status.raw.id;

      const result = await this.#request(`documents/${docId}/pdf`);
      return result.pdf_url || result.url;
    } catch (error) {
      console.error('FactoPlugin obtenerPdf error:', error);
      throw error;
    }
  }

  /**
   * Synchronizes the RCV (Registro de Compras y Ventas) for a period.
   * @param {string} periodo - The period (e.g., '2024-05').
   * @returns {Promise<Object>} Synchronization results.
   */
  async sincronizarRCV(periodo) {
    try {
      const result = await this.#request(`rcv?period=${periodo.replace('-', '')}`);
      return result;
    } catch (error) {
      console.error('FactoPlugin sincronizarRCV error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Returns the unique name of the plugin.
   * @returns {string}
   */
  getNombre() {
    return 'Facto (Koywe)';
  }
}
