import IBillingPlugin from '../IBillingPlugin.js';

/**
 * Implementation of IBillingPlugin for Facto (Koywe Billing API V1).
 * API Documentation: https://api-billing.koywe.com/V1/
 */
export class FactoPlugin extends IBillingPlugin {
  #clientId;
  #clientSecret;
  #username;
  #password;
  #accountId;
  #baseUrl;
  #token;
  #tokenExpiry;

  constructor(options = {}) {
    super();
    this.#clientId = options.clientId;
    this.#clientSecret = options.clientSecret;
    this.#username = options.username;
    this.#password = options.password;
    this.#accountId = options.accountId;
    // Base URL defaults to production, but can be overridden by options.
    // Sandbox usually uses the same V1 endpoint but with demo credentials.
    this.#baseUrl = options.baseUrl || 'https://api-billing.koywe.com/V1';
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
      const response = await fetch(`${this.#baseUrl}/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          grant_type: 'password',
          client_id: this.#clientId,
          client_secret: this.#clientSecret,
          username: this.#username,
          password: this.#password,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Auth failed: ${response.statusText} ${JSON.stringify(errorData)}`);
      }

      const data = await response.json();
      this.#token = data.access_token;
      
      // Use expires_in from response or default to 1 hour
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

    // Ensure endpoint starts with /
    const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = `${this.#baseUrl}${path}`;
    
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
    // Map Cubica DTE types to Facto internal IDs
    const dteMapping = {
      33: 2,  // Factura Electrónica
      39: 37, // Boleta Electrónica
      61: 16, // Nota de Crédito
      56: 17, // Nota de Débito
      52: 4,  // Guía de Despacho
    };

    const documentTypeId = dteMapping[documento.tipoDte] || 2;
    const isExempt = [34, 41].includes(documento.tipoDte);

    const netAmount = Math.round(documento.calcularSubtotal());
    const taxAmount = isExempt ? 0 : Math.round(documento.calcularIva());
    const totalAmount = netAmount + taxAmount;

    // Map Cubica Factura entity to Facto JSON format (Koywe Billing V1)
    const factoDocument = {
      header: {
        account_id: Number(this.#accountId),
        document_type_id: String(documentTypeId),
        received_issued_flag: 1, // Issued
        issue_date: documento.fechaEmision || new Date().toISOString().slice(0, 10),
        
        // Receiver details
        receiver_tax_id_code: `${documento.rutReceptor}-${documento.dvReceptor}`,
        receiver_tax_id_type: 'CL-RUT',
        receiver_legal_name: documento.clienteNombre,
        // Optional but recommended fields if available in domain
        receiver_address: documento.clienteDireccion || 'Direccion pendiente',
        receiver_district: documento.clienteComuna || 'Comuna pendiente',
        receiver_city: documento.clienteCiudad || 'Ciudad pendiente',
        receiver_country_id: 253, // Chile
        receiver_activity: documento.clienteGiro || 'Giro pendiente',
        
        payment_conditions: '0', // Cash by default
        currency_id: 39, // CLP
      },
      details: (documento.items || []).map(item => {
        const itemNet = Math.round(item.cantidad * item.precioUnitario);
        const itemTax = isExempt ? 0 : Math.round(itemNet * 0.19);
        const itemTotal = itemNet + itemTax;

        return {
          quantity: item.cantidad,
          sku: item.sku || 'GENERIC',
          line_description: item.descripcion || 'Producto/Servicio',
          unit_measure: 'UN',
          unit_price: item.precioUnitario,
          total_taxes: itemTax,
          total_amount_line: itemTotal,
          taxes: isExempt ? [] : [
            {
              tax_type_id: '387', // IVA 19% in Koywe
              tax_percentage: 19,
              tax_amount: itemTax
            }
          ]
        };
      }),
      totals: {
        net_amount: netAmount,
        taxes_amount: taxAmount,
        total_amount: totalAmount
      }
    };

    try {
      const result = await this.#request('/documents', {
        method: 'POST',
        body: JSON.stringify(factoDocument),
      });

      if (!result || !result.header) {
         throw new Error(`Unexpected API response: ${JSON.stringify(result)}`);
      }

      // Facto V1 returns the document object with document_number (folio) and document_id
      return {
        success: true,
        folio: result.header.document_number,
        dte_type: documento.tipoDte,
        id: result.document_id, // Internal Koywe ID
        pdf: result.electronic_document?.document_pdf || result.document_pdf, // Base64 PDF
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
    // Note: In Koywe V1, it's easier to search by internal document_id if we have it,
    // but the interface provides folio and tipoDte.
    try {
      // Mapping for search
      const dteMapping = { 33: 2, 39: 37, 61: 16, 56: 17 };
      const internalTypeId = dteMapping[tipoDte] || 2;

      const result = await this.#request(`/documents?document_number=${folio}&document_type_id=${internalTypeId}`);
      
      const documentsList = result.documents || result._embedded?.documents || [];
      const doc = (documentsList.length > 0) ? documentsList[0] : null;
      
      if (!doc) {
        throw new Error(`Document with folio ${folio} and type ${tipoDte} not found.`);
      }

      // We need to fetch the full document to get status details if not in list
      const fullDoc = await this.#request(`/documents/${doc.document_id}`);

      return {
        status: fullDoc.header?.document_status || fullDoc.document_status,
        sii_status: fullDoc.header?.taxbureau_validation_status || fullDoc.taxbureau_validation_status,
        raw: fullDoc,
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
   * @returns {Promise<string>} The PDF URL or Data URI.
   */
  async obtenerPdf(folio, tipoDte) {
    try {
      const status = await this.consultarEstado(folio, tipoDte);
      const pdfBase64 = status.raw.electronic_document?.document_pdf || status.raw.document_pdf;
      
      if (!pdfBase64) {
        throw new Error('PDF not found in document data.');
      }

      return `data:application/pdf;base64,${pdfBase64}`;
    } catch (error) {
      console.error('FactoPlugin obtenerPdf error:', error);
      throw error;
    }
  }

  /**
   * Synchronizes the RCV (Registro de Compras y Ventas) for a period.
   * @param {string} periodo - The period (e.g., '2024-05').
   * @param {'ventas'|'compras'} [tipo] - Type of documents to synchronize.
   * @returns {Promise<Object>} Synchronization results.
   */
  async sincronizarRCV(periodo, tipo = 'ventas') {
    try {
      const [year, month] = periodo.split('-');
      const dateFrom = `${year}-${month}-01`;
      const dateTo = new Date(year, month, 0).toISOString().slice(0, 10);
      
      const flag = (tipo === 'compras') ? 2 : 1;

      const result = await this.#request(`/documents?issue_date_from=${dateFrom}&issue_date_to=${dateTo}&received_issued_flag=${flag}&per_page=100`);
      
      const documentsList = result.documents || result._embedded?.documents || [];

      return {
        success: true,
        count: result.total_items || documentsList.length,
        documents: documentsList,
        raw: result
      };
    } catch (error) {
      console.error('FactoPlugin sincronizarRCV error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Synchronizes contacts (Clients/Suppliers) from Facto.
   * @returns {Promise<Object>} Synchronization results.
   */
  async sincronizarContactos() {
    try {
      // In Koywe V1, contacts are retrieved via the /contacts endpoint
      const result = await this.#request('/contacts?per_page=200');
      
      const contactsList = result.contacts || result._embedded?.contacts || [];

      return {
        success: true,
        count: result.total_items || contactsList.length,
        contacts: contactsList,
        raw: result
      };
    } catch (error) {
      console.error('FactoPlugin sincronizarContactos error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Sends an acknowledgment of receipt (Acceptance/Rejection) for an incoming invoice.
   * @param {string|number} documentId - The internal Facto document ID from the inbox.
   * @param {'ACD'|'ERM'|'RCD'|'RFT'|'RFP'} status - The status code (ACD=Acceptance, RCD=Rejection).
   * @param {string} [description] - Optional reason for rejection or comment.
   * @returns {Promise<Object>} The result of the operation.
   */
  async enviarAcuseRecibo(documentId, status, description = '') {
    try {
      const result = await this.#request(`/inbox/${documentId}/status`, {
        method: 'POST',
        body: JSON.stringify({
          status,
          description
        }),
      });

      return {
        success: true,
        raw: result
      };
    } catch (error) {
      console.error('FactoPlugin enviarAcuseRecibo error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Retrieves payment status for a document.
   * @param {string|number} documentId - Internal Facto ID.
   * @returns {Promise<Object>} Payment status data.
   */
  async consultarPagos(documentId) {
    try {
      // Endpoint typically follows the pattern /documents/{id}/payments or returns info in the main object
      const result = await this.#request(`/documents/${documentId}`);
      
      // Map Facto payment status to Cubica
      // If it's a list of payments, we check if total paid equals total amount
      const totalAmount = result.totals?.total_amount || 0;
      const paidAmount = result.totals?.paid_amount || 0;
      const balance = totalAmount - paidAmount;

      return {
        success: true,
        isPaid: balance <= 0 && totalAmount > 0,
        paidAmount,
        balance,
        raw: result
      };
    } catch (error) {
      console.error('FactoPlugin consultarPagos error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Retrieves the number of available folios for each DTE type.
   * @returns {Promise<Object>} Folio usage data.
   */
  async consultarFoliosDisponibles() {
    try {
      const results = await this.#request('/document_authorizations');
      const authorizations = Array.isArray(results) ? results : (results.authorizations || []);

      const summary = authorizations
        .filter(auth => auth.is_active)
        .map(auth => {
          const remaining = (auth.end_folio || 0) - (auth.last_folio_used || 0);
          return {
            dteType: auth.document_type_id, // Note: these are Facto internal IDs
            remaining,
            expirationDate: auth.expiration_date
          };
        });

      return {
        success: true,
        summary
      };
    } catch (error) {
      console.error('FactoPlugin consultarFoliosDisponibles error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Emits a Guía de Despacho (DTE 52).
   * @param {Object} guia - The guide data to emit.
   * @returns {Promise<Object>} The emission result.
   */
  async emitirGuiaDespacho(guia) {
    // Guía de Despacho is DTE 52, which maps to internal ID 4 in Koywe
    const documentoConTipo = {
      ...guia,
      tipoDte: 52
    };
    return this.emitirDTE(documentoConTipo);
  }

  /**
   * Returns the unique name of the plugin.
   * @returns {string}
   */
  getNombre() {
    return 'Facto (Koywe)';
  }
}
