/**
 * SiiAuthService — Autenticación con el SII Chile
 *
 * Implementa el flujo de 2 pasos requerido por todos los servicios SII:
 *   1. Obtener semilla (getSeed) — sin autenticación
 *   2. Firmar semilla con certificado digital y canjear por token (getToken)
 *
 * Referencia: Manual de Certificación DTE SII Chile — sección Autenticación
 * Endpoints certificación: https://maullin.sii.cl/DTEWS/GetTokenFromSeed.jws
 * Endpoints producción:    https://palena.sii.cl/DTEWS/GetTokenFromSeed.jws
 *
 * Requisitos del certificado:
 *   - Formato PKCS#12 (.pfx / .p12)
 *   - Emitido por AC acreditada ante el SII (E-Sign, Acepta, GlobalSign, etc.)
 *   - Variables de entorno: SII_CERT_PATH, SII_CERT_PASS
 *
 * Uso:
 *   const auth = new SiiAuthService({ produccion: false });
 *   const token = await auth.obtenerToken();
 */

import { readFileSync } from 'node:fs';
import { SignedXml } from 'xml-crypto';
import * as forge from 'node-forge'; // xml-crypto requiere node-forge internamente

const ENDPOINT_CERT = 'https://maullin.sii.cl/DTEWS/GetTokenFromSeed.jws';
const ENDPOINT_PROD = 'https://palena.sii.cl/DTEWS/GetTokenFromSeed.jws';

/** @param {string} tag @param {string} value */
const soapEnvelope = (tag, body) => `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/">
  <soapenv:Body>
    <${tag}>${body}</${tag}>
  </soapenv:Body>
</soapenv:Envelope>`;

/** Extrae el texto de un tag XML simple */
const extractTag = (xml, tag) => {
  const m = xml.match(new RegExp(`<${tag}[^>]*>([^<]*)</${tag}>`));
  return m ? m[1].trim() : null;
};

export class SiiAuthService {
  /**
   * @param {{ produccion?: boolean, certPath?: string, certPass?: string }} opts
   */
  constructor({ produccion = false, certPath, certPass } = {}) {
    this.endpoint = produccion ? ENDPOINT_PROD : ENDPOINT_CERT;
    this.certPath = certPath ?? process.env.SII_CERT_PATH;
    this.certPass = certPass ?? process.env.SII_CERT_PASS;
    this._tokenCache = null;
    this._tokenExpires = null;
  }

  /**
   * Obtiene un token SII válido.
   * Reutiliza el token cacheado si aún es válido (55 min de vida útil, renovación 5 min antes).
   * @returns {Promise<string>}
   */
  async obtenerToken() {
    const ahora = Date.now();
    if (this._tokenCache && this._tokenExpires && ahora < this._tokenExpires) {
      return this._tokenCache;
    }

    const semilla = await this._obtenerSemilla();
    const xmlFirmado = this._firmarSemilla(semilla);
    const token = await this._canjearToken(xmlFirmado);

    // Token SII válido ~60 min; renovamos 5 min antes
    this._tokenCache = token;
    this._tokenExpires = ahora + 55 * 60 * 1000;
    return token;
  }

  // ── Paso 1: Obtener semilla ─────────────────────────────────────────────────

  async _obtenerSemilla() {
    const soap = soapEnvelope('getSeed', '');
    const res = await fetch(this.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/xml; charset=utf-8', SOAPAction: '' },
      body: soap,
    });

    if (!res.ok) throw new Error(`SII getSeed HTTP ${res.status}`);
    const xml = await res.text();

    const estado = extractTag(xml, 'ESTADO');
    if (estado !== '00') {
      const glosa = extractTag(xml, 'GLOSA') ?? 'Error desconocido';
      throw new Error(`SII getSeed error estado ${estado}: ${glosa}`);
    }

    const semilla = extractTag(xml, 'SEMILLA');
    if (!semilla) throw new Error('SII getSeed: semilla no encontrada en respuesta');
    return semilla;
  }

  // ── Paso 2: Firmar semilla con certificado ──────────────────────────────────

  /**
   * Firma el XML de la semilla con el certificado PKCS#12 de la empresa.
   * Usa xmldsig (XML Digital Signature — W3C) requerido por el SII.
   * @param {string} semilla
   * @returns {string} XML firmado
   */
  _firmarSemilla(semilla) {
    if (!this.certPath) {
      throw new Error(
        'SiiAuthService: certificado no configurado. ' +
        'Define SII_CERT_PATH y SII_CERT_PASS en el archivo .env',
      );
    }

    // Leer el certificado PKCS#12
    const pfxBuf = readFileSync(this.certPath);
    const pfxDer = forge.util.createBuffer(pfxBuf.toString('binary'));
    const pfx = forge.pkcs12.pkcs12FromAsn1(forge.asn1.fromDer(pfxDer), this.certPass ?? '');

    // Extraer clave privada y certificado X.509
    const keyBag = pfx.getBags({ bagType: forge.pki.oids.pkcs8ShroudedKeyBag });
    const certBag = pfx.getBags({ bagType: forge.pki.oids.certBag });

    const privateKeyForge = keyBag[forge.pki.oids.pkcs8ShroudedKeyBag][0].key;
    const certForge = certBag[forge.pki.oids.certBag][0].cert;

    const privateKeyPem = forge.pki.privateKeyToPem(privateKeyForge);
    const certPem = forge.pki.certificateToPem(certForge);

    // Construir XML de semilla para firmar
    const xmlSemilla = `<getToken><item><Semilla>${semilla}</Semilla></item></getToken>`;

    // Firmar con xml-crypto (xmldsig enveloped)
    const sig = new SignedXml({ privateKey: privateKeyPem });
    sig.addReference({
      xpath: '//*[local-name(.)=\'getToken\']',
      transforms: ['http://www.w3.org/TR/2001/REC-xml-c14n-20010315'],
      digestAlgorithm: 'http://www.w3.org/2000/09/xmldsig#sha1',
    });
    sig.signatureAlgorithm = 'http://www.w3.org/2000/09/xmldsig#rsa-sha1';
    sig.keyInfoProvider = {
      getKeyInfo: () => `<X509Data><X509Certificate>${certPem
        .replace('-----BEGIN CERTIFICATE-----', '')
        .replace('-----END CERTIFICATE-----', '')
        .replace(/\n/g, '')}</X509Certificate></X509Data>`,
    };
    sig.computeSignature(xmlSemilla);
    return sig.getSignedXml();
  }

  // ── Paso 3: Canjear semilla firmada por token ───────────────────────────────

  async _canjearToken(xmlFirmado) {
    const soap = soapEnvelope('getToken', `<item>${xmlFirmado}</item>`);
    const res = await fetch(this.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/xml; charset=utf-8', SOAPAction: '' },
      body: soap,
    });

    if (!res.ok) throw new Error(`SII getToken HTTP ${res.status}`);
    const xml = await res.text();

    const estado = extractTag(xml, 'ESTADO');
    if (estado !== '00') {
      const glosa = extractTag(xml, 'GLOSA') ?? 'Error desconocido';
      throw new Error(`SII getToken error estado ${estado}: ${glosa}`);
    }

    const token = extractTag(xml, 'TOKEN');
    if (!token) throw new Error('SII getToken: token no encontrado en respuesta');
    return token;
  }
}
