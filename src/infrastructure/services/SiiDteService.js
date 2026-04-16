/**
 * SiiDteService — Servicio de consulta de estado DTE al SII Chile
 *
 * Referencia: Manual OI2004_CEDTE_MDE_1.10
 * Endpoint certificación: https://maullin.sii.cl/DTEWS/QueryEstDte.jws
 * Endpoint producción:    https://palena.sii.cl/DTEWS/QueryEstDte.jws
 *
 * El servicio expone un método SOAP: getEstDte
 * Retorna un XML con: ESTADO, GLOSA, ERR_CODE, GLOSA_ERR, NUM_ATENCION
 *
 * Estados posibles (Tabla 3-4 del manual):
 *   DOK  Documento recibido, datos coinciden
 *   DNK  Documento recibido, datos NO coinciden
 *   FAU  Documento no recibido por el SII
 *   FNA  Documento no autorizado
 *   FAN  Documento anulado
 *   EMP  Empresa no autorizada a emitir DTEs
 *   TMD  Existe Nota de Débito que modifica texto
 *   TMC  Existe Nota de Crédito que modifica texto
 *   MMD  Existe Nota de Débito que modifica montos
 *   MMC  Existe Nota de Crédito que modifica montos
 *   AND  Existe Nota de Débito que anula documento
 *   ANC  Existe Nota de Crédito que anula documento
 */

const ENDPOINT_CERT = 'https://maullin.sii.cl/DTEWS/QueryEstDte.jws';
const ENDPOINT_PROD = 'https://palena.sii.cl/DTEWS/QueryEstDte.jws';

/**
 * @typedef {Object} EstadoDteResult
 * @property {string} estado       - Código estado SII (DOK, DNK, FAU, etc.)
 * @property {string} glosa        - Glosa del estado
 * @property {number} errCode      - Código de error (0-15)
 * @property {string} glosaErr     - Glosa del error
 * @property {string} numAtencion  - Número de atención (identificador consulta)
 */

export class SiiDteService {
  /**
   * @param {{ produccion?: boolean }} [opts]
   */
  constructor({ produccion = false } = {}) {
    this.endpoint = produccion ? ENDPOINT_PROD : ENDPOINT_CERT;
  }

  /**
   * Consulta el estado de un DTE en el SII mediante el WS QueryEstDte.
   *
   * @param {{
   *   rutConsultante: string,  // RUT sin DV (numérico)
   *   dvConsultante: string,   // DV del RUT consultante
   *   rutCompania: string,     // RUT del emisor sin DV
   *   dvCompania: string,      // DV del emisor
   *   rutReceptor: string,     // RUT del receptor sin DV
   *   dvReceptor: string,      // DV del receptor
   *   tipoDte: number,         // Tipo DTE: 33, 39, 56, 61
   *   folioDte: number,        // Folio del DTE
   *   fechaEmision: Date,      // Fecha de emisión del DTE
   *   montoDte: number,        // Monto total del DTE (incluye IVA)
   *   token: string,           // Token de autenticación automática
   * }} params
   * @returns {Promise<EstadoDteResult>}
   */
  async consultarEstado(params) {
    const {
      rutConsultante, dvConsultante,
      rutCompania, dvCompania,
      rutReceptor, dvReceptor,
      tipoDte, folioDte,
      fechaEmision, montoDte,
      token,
    } = params;

    // FechaEmisionDte en formato DDMMAAAA según especificación SII
    const fecha = new Date(fechaEmision);
    const dd = String(fecha.getDate()).padStart(2, '0');
    const mm = String(fecha.getMonth() + 1).padStart(2, '0');
    const aaaa = fecha.getFullYear();
    const fechaFormateada = `${dd}${mm}${aaaa}`;

    const soapBody = `<?xml version="1.0" encoding="UTF-8"?>
<SOAP-ENV:Envelope
  xmlns:SOAP-ENV="http://schemas.xmlsoap.org/soap/envelope/"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xmlns:xsd="http://www.w3.org/2001/XMLSchema"
  SOAP-ENV:encodingStyle="http://schemas.xmlsoap.org/soap/encoding/">
  <SOAP-ENV:Body>
    <m:getEstDte xmlns:m="http://maullin.sii.cl/DTEWS/QueryEstDte.jws">
      <RutConsultante xsi:type="xsd:string">${rutConsultante}</RutConsultante>
      <DvConsultante xsi:type="xsd:string">${dvConsultante}</DvConsultante>
      <RutCompania xsi:type="xsd:string">${rutCompania}</RutCompania>
      <DvCompania xsi:type="xsd:string">${dvCompania}</DvCompania>
      <RutReceptor xsi:type="xsd:string">${rutReceptor}</RutReceptor>
      <DvReceptor xsi:type="xsd:string">${dvReceptor}</DvReceptor>
      <TipoDte xsi:type="xsd:string">${tipoDte}</TipoDte>
      <FolioDte xsi:type="xsd:string">${folioDte}</FolioDte>
      <FechaEmisionDte xsi:type="xsd:string">${fechaFormateada}</FechaEmisionDte>
      <MontoDte xsi:type="xsd:string">${montoDte}</MontoDte>
      <Token xsi:type="xsd:string">${token}</Token>
    </m:getEstDte>
  </SOAP-ENV:Body>
</SOAP-ENV:Envelope>`;

    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
        SOAPAction: '""',
      },
      body: soapBody,
    });

    if (!response.ok) {
      throw new Error(`Error HTTP ${response.status} al consultar SII QueryEstDte`);
    }

    const xml = await response.text();
    return this.#parsearRespuesta(xml);
  }

  /**
   * Parsea el XML de respuesta del SII y extrae los campos relevantes.
   * La respuesta viene HTML-encoded dentro del tag <getEstDteReturn>.
   *
   * @param {string} xmlRaw
   * @returns {EstadoDteResult}
   */
  #parsearRespuesta(xmlRaw) {
    // Extraer el contenido del tag getEstDteReturn (puede estar HTML-encoded)
    const match = xmlRaw.match(/<getEstDteReturn[^>]*>([\s\S]*?)<\/getEstDteReturn>/);
    if (!match) throw new Error('Respuesta SII inesperada: no se encontró getEstDteReturn');

    // Decodificar entidades HTML
    const inner = match[1]
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, '&');

    const get = (tag) => {
      const m = inner.match(new RegExp(`<${tag}>([^<]*)</${tag}>`));
      return m ? m[1].trim() : null;
    };

    const estado = get('ESTADO');
    const glosa = get('GLOSA') ?? get('GLOSA_ESTADO') ?? '';
    const errCodeRaw = get('ERR_CODE');
    const glosaErr = get('GLOSA_ERR') ?? '';
    const numAtencion = get('NUM_ATENCION') ?? '';

    if (!estado) throw new Error('Respuesta SII inesperada: campo ESTADO ausente');

    return {
      estado,
      glosa,
      errCode: errCodeRaw !== null ? Number(errCodeRaw) : null,
      glosaErr,
      numAtencion,
    };
  }

  /**
   * Devuelve la descripción legible de un estado DTE.
   * @param {string} estado
   */
  static descripcionEstado(estado) {
    const map = {
      DOK: 'Documento recibido por el SII — datos coinciden',
      DNK: 'Documento recibido por el SII — datos NO coinciden',
      FAU: 'Documento no recibido por el SII',
      FNA: 'Documento no autorizado',
      FAN: 'Documento anulado en el SII',
      EMP: 'Empresa no autorizada a emitir DTEs',
      TMD: 'Existe Nota de Débito que modifica texto del documento',
      TMC: 'Existe Nota de Crédito que modifica texto del documento',
      MMD: 'Existe Nota de Débito que modifica montos del documento',
      MMC: 'Existe Nota de Crédito que modifica montos del documento',
      AND: 'Existe Nota de Débito que anula el documento',
      ANC: 'Existe Nota de Crédito que anula el documento',
    };
    return map[estado] ?? `Estado desconocido: ${estado}`;
  }
}
