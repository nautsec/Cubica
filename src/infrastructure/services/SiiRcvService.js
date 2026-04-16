/**
 * SiiRcvService — Consulta del Registro de Compras y Ventas (RCV) del SII Chile
 *
 * Consume el servicio SOAP `listarEventosDteRcv` del WS wsRPTDTE.
 * Retorna el detalle de compras (documentos recibidos) de un período.
 *
 * Endpoint certificación: https://maullin.sii.cl/DTEWS/services/wsRPTDTE
 * Endpoint producción:    https://palena.sii.cl/DTEWS/services/wsRPTDTE
 *
 * Uso:
 *   const auth  = new SiiAuthService({ produccion: false });
 *   const rcv   = new SiiRcvService({ auth, produccion: false });
 *   const compras = await rcv.listarCompras({
 *     rutEmpresa: '76123456',
 *     dvEmpresa: 'K',
 *     periodo: '202503',          // AAAAMM
 *     tipoDte: 0,                 // 0 = todos
 *   });
 */

import { Gasto } from '../../domain/gastos/Gasto.js';

const ENDPOINT_CERT = 'https://maullin.sii.cl/DTEWS/services/wsRPTDTE';
const ENDPOINT_PROD = 'https://palena.sii.cl/DTEWS/services/wsRPTDTE';

const SOAP_NS = 'xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:rcv="http://rcv.sii.cl"';

/** Extrae el texto de todos los elementos de un tag dado (puede repetirse) */
const extractAll = (xml, tag) => {
  const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'g');
  const results = [];
  let m;
  while ((m = regex.exec(xml)) !== null) results.push(m[1].trim());
  return results;
};

/** Extrae el primer texto de un tag */
const extractTag = (xml, tag) => {
  const m = xml.match(new RegExp(`<${tag}[^>]*>([^<]*)</${tag}>`));
  return m ? m[1].trim() : null;
};

/** Parsea un bloque XML <DTE>…</DTE> al objeto Gasto */
const parseDteToGasto = (dteXml, periodo) => {
  const rutEmisor = extractTag(dteXml, 'RUT_EMISOR') ?? '';
  const nombreEmisor = extractTag(dteXml, 'RAZON_SOCIAL_EMISOR') ?? '';
  const tipoDte = Number(extractTag(dteXml, 'TIPO_DTE') ?? 33);
  const folio = Number(extractTag(dteXml, 'FOLIO') ?? 0);
  const fechaEmision = extractTag(dteXml, 'FECHA_EMISION');
  const montoNeto = Number(extractTag(dteXml, 'MONTO_NETO') ?? 0);
  const montoIva = Number(extractTag(dteXml, 'MONTO_IVA') ?? 0);
  const montoExento = Number(extractTag(dteXml, 'MONTO_EXENTO') ?? 0);
  const montoTotal = Number(extractTag(dteXml, 'MONTO_TOTAL') ?? 0);
  const estadoRcv = extractTag(dteXml, 'ESTADO_DTE') ?? 'REGISTRO';
  const fechaAcuse = extractTag(dteXml, 'FECHA_ACUSE_RECIBO');

  return new Gasto({
    rutProveedor: rutEmisor,
    nombreProveedor: nombreEmisor,
    tipoDte,
    folio,
    fechaEmision,
    montoNeto,
    montoIva,
    montoExento,
    montoTotal,
    estadoRcv,
    origen: 'sii_rcv',
    fechaAcuse,
    periodoRcv: periodo,
  });
};

export class SiiRcvService {
  /**
   * @param {{ auth: import('./SiiAuthService.js').SiiAuthService, produccion?: boolean }} opts
   */
  constructor({ auth, produccion = false }) {
    this.auth = auth;
    this.endpoint = produccion ? ENDPOINT_PROD : ENDPOINT_CERT;
  }

  /**
   * Lista las compras recibidas de un período desde el RCV SII.
   * @param {{
   *   rutEmpresa: string,  // RUT sin DV
   *   dvEmpresa: string,   // DV del RUT
   *   periodo: string,     // Formato AAAAMM (ej. '202503')
   *   tipoDte?: number,    // 0 = todos los tipos, 33 = solo facturas, etc.
   *   estado?: string,     // 'REGISTRO' | 'PENDIENTE' | 'NO_INCLUIR'
   * }} params
   * @returns {Promise<import('../../domain/gastos/Gasto.js').Gasto[]>}
   */
  async listarCompras({ rutEmpresa, dvEmpresa, periodo, tipoDte = 0, estado = 'REGISTRO' }) {
    const token = await this.auth.obtenerToken();

    const soap = `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope ${SOAP_NS}>
  <soapenv:Header/>
  <soapenv:Body>
    <rcv:listarEventosDteRcv>
      <TOKEN>${token}</TOKEN>
      <rutReceptor>${rutEmpresa}</rutReceptor>
      <dvReceptor>${dvEmpresa}</dvReceptor>
      <periodo>${periodo}</periodo>
      <tipoDoc>${tipoDte}</tipoDoc>
      <estado>${estado}</estado>
    </rcv:listarEventosDteRcv>
  </soapenv:Body>
</soapenv:Envelope>`;

    const res = await fetch(this.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
        SOAPAction: 'listarEventosDteRcv',
      },
      body: soap,
    });

    if (!res.ok) throw new Error(`SII RCV HTTP ${res.status}`);
    const xml = await res.text();

    // Verificar estado de la respuesta
    const codigoRespuesta = extractTag(xml, 'CODIGO_RESPUESTA');
    if (codigoRespuesta && codigoRespuesta !== '0') {
      const glosa = extractTag(xml, 'GLOSA_RESPUESTA') ?? 'Error RCV SII';
      throw new Error(`SII RCV error ${codigoRespuesta}: ${glosa}`);
    }

    // Parsear cada bloque <DTE>…</DTE>
    const bloquesDte = extractAll(xml, 'DTE');
    return bloquesDte
      .filter((b) => b.includes('FOLIO'))
      .map((b) => parseDteToGasto(b, periodo));
  }
}
