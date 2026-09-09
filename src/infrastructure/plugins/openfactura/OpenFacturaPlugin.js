import IBillingPlugin from '../IBillingPlugin.js';
import logger from '../../logging/logger.js';

/**
 * OpenFacturaPlugin — Adaptador de integración con OpenFactura (Haulmer).
 * Documentación API: https://openfactura.haulmer.com/
 */
export class OpenFacturaPlugin extends IBillingPlugin {
  #apiKey;
  #environment;
  #baseUrl;

  /**
   * @param {Object} options
   * @param {string} options.apiKey - Clave de API provista por Haulmer/OpenFactura.
   * @param {'sandbox'|'production'} [options.environment='sandbox'] - Entorno de ejecución.
   * @param {string} [options.baseUrl] - Sobrescribe la URL base si es necesario.
   */
  constructor(options = {}) {
    super();
    this.#apiKey = options.apiKey || '';
    this.#environment = options.environment === 'production' ? 'production' : 'sandbox';

    if (options.baseUrl) {
      this.#baseUrl = options.baseUrl;
    } else {
      this.#baseUrl = this.#environment === 'production'
        ? 'https://api.haulmer.com/v2/'
        : 'https://dev-api.haulmer.com/v2/';
    }
  }

  /**
   * Retorna la URL base configurada.
   * @returns {string}
   */
  getBaseUrl() {
    return this.#baseUrl;
  }

  /**
   * Retorna el identificador del plugin.
   * @returns {string}
   */
  getNombre() {
    return 'openfactura';
  }

  /**
   * Ejecuta peticiones autenticadas hacia OpenFactura.
   * @private
   */
  async #request(endpoint, options = {}) {
    const url = `${this.#baseUrl}${endpoint.replace(/^\//, '')}`;
    const headers = {
      'Content-Type': 'application/json',
      'ApiKey': this.#apiKey,
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`OpenFactura API error [${response.status}]: ${response.statusText} ${JSON.stringify(errorData)}`);
      }

      return await response.json();
    } catch (err) {
      logger.error(`[OpenFactura] Error en petición a ${endpoint}: ${err.message}`, { err });
      throw err;
    }
  }

  /**
   * Normaliza un RUT eliminando puntos y asegurando guion.
   * @private
   */
  #normalizarRut(rut) {
    if (!rut) return '';
    return String(rut).replace(/\./g, '').trim().toUpperCase();
  }

  /**
   * Emite un DTE (Factura 33, Boleta 39, Nota de Crédito 61).
   * @param {Object} documento - Entidad Factura o Boleta de Cúbica.
   * @param {Object} [empresa] - Datos del emisor.
   * @returns {Promise<Object>} Resultado de la emisión.
   */
  async emitirDTE(documento, empresa = {}) {
    const tipoDte = documento.tipoDte || 33;
    const neto = Math.round(documento.calcularSubtotal ? documento.calcularSubtotal() : (documento.montoNeto || 0));
    const iva = Math.round(documento.calcularIva ? documento.calcularIva() : (documento.montoIva || 0));
    const total = Math.round(documento.calcularTotal ? documento.calcularTotal() : (documento.montoTotal || 0));

    // Determinar receptor
    let rutReceptor = '';
    if (documento.rutReceptor && documento.dvReceptor) {
      rutReceptor = `${documento.rutReceptor}-${documento.dvReceptor}`;
    } else if (documento.rutReceptor) {
      rutReceptor = this.#normalizarRut(documento.rutReceptor);
    } else if (tipoDte === 39) {
      // Boleta consumidor final
      rutReceptor = '66666666-6';
    }

    const rutEmisor = this.#normalizarRut(empresa.rut || '');

    const fechaEmis = documento.fechaEmision
      ? (typeof documento.fechaEmision === 'string' ? documento.fechaEmision.split('T')[0] : documento.fechaEmision.toISOString().split('T')[0])
      : new Date().toISOString().split('T')[0];

    const fechaVenc = documento.fechaVencimiento
      ? (typeof documento.fechaVencimiento === 'string' ? documento.fechaVencimiento.split('T')[0] : documento.fechaVencimiento.toISOString().split('T')[0])
      : fechaEmis;

    const items = (documento.items || []).map((item, idx) => ({
      NroLinDet: idx + 1,
      NmbItem: item.descripcion || item.nombre || 'Producto / Servicio',
      QtyItem: Number(item.cantidad || 1),
      PrcItem: Math.round(Number(item.precioUnitario || 0)),
      MontoItem: Math.round(Number(item.cantidad || 1) * Number(item.precioUnitario || 0)),
    }));

    const dtePayload = {
      response: ['XML', 'PDF', 'TIMBRE'],
      dte: {
        Encabezado: {
          IdDoc: {
            TipoDTE: tipoDte,
            Folio: documento.folioDte || 0,
            FchEmis: fechaEmis,
            FmaPago: 1, // Contado por defecto
            FchVenc: fechaVenc,
          },
          Emisor: {
            RUTEmisor: rutEmisor,
            RznSoc: empresa.nombre || 'Emisor',
            GiroEmis: empresa.giro || 'Giro Comercial',
            Acteco: empresa.acteco || 0,
            DirOrigen: empresa.direccion || '',
            CmnaOrigen: empresa.comuna || '',
            CiudadOrigen: empresa.ciudad || '',
          },
          Receptor: {
            RUTRecep: rutReceptor,
            RznSocRecep: documento.clienteNombre || (tipoDte === 39 ? 'Consumidor Final' : 'Cliente'),
            GiroRecep: documento.clienteGiro || (tipoDte === 39 ? 'Particular' : 'Giro General'),
            DirRecep: documento.clienteDireccion || '',
            CmnaRecep: documento.clienteComuna || '',
            CiudadRecep: documento.clienteCiudad || '',
          },
          Totales: {
            MntNeto: neto,
            TasaIVA: 19,
            IVA: iva,
            MntTotal: total,
          },
        },
        Detalle: items,
      },
    };

    try {
      const data = await this.#request('dte/document', {
        method: 'POST',
        body: JSON.stringify(dtePayload),
      });

      return {
        success: true,
        folio: data.FOLIO,
        token: data.TOKEN,
        pdfUrl: data.PDF,
        xml: data.XML,
        timbre: data.TIMBRE,
        raw: data,
      };
    } catch (err) {
      return {
        success: false,
        error: err.message,
      };
    }
  }

  /**
   * Consulta el estado de un DTE emitido mediante su token o folio.
   * @param {string|number} token - Token identificador o folio del DTE.
   * @param {number} [_tipoDte]
   * @returns {Promise<Object>}
   */
  async consultarEstado(token, _tipoDte) {
    try {
      const data = await this.#request(`dte/status/${token}`);
      return {
        success: true,
        status: data.STATUS,
        sii_status: data.SII_STATUS,
        glosa: data.GLOSA,
        raw: data,
      };
    } catch (err) {
      return {
        success: false,
        error: err.message,
      };
    }
  }

  /**
   * Recupera la URL o contenido del PDF de un DTE.
   * @param {string|number} token
   * @param {number} [_tipoDte]
   * @returns {Promise<string>} URL del PDF.
   */
  async obtenerPdf(token, _tipoDte) {
    const data = await this.#request(`dte/pdf/${token}`);
    return data.PDF || data.url || data;
  }

  /**
   * Sincroniza compras recibidas desde el Registro de Compras y Ventas (RCV) del SII.
   * @param {string} periodo - Periodo en formato YYYY-MM (ej. "2026-09").
   * @returns {Promise<Array<Object>>} Lista de documentos recibidos.
   */
  async sincronizarRCV(periodo) {
    const data = await this.#request('sii/rcv/purchases', {
      method: 'POST',
      body: JSON.stringify({ periodo }),
    });

    return Array.isArray(data) ? data : (data.compras || data.documents || []);
  }
}

export default OpenFacturaPlugin;
