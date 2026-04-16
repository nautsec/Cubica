/**
 * ImportarComprasRcv — Sincroniza compras desde el RCV del SII Chile.
 *
 * Requiere que SiiAuthService y SiiRcvService estén correctamente configurados
 * con el certificado digital de la empresa (variables SII_CERT_PATH, SII_CERT_PASS).
 */
import { SiiAuthService } from '../../infrastructure/services/SiiAuthService.js';
import { SiiRcvService } from '../../infrastructure/services/SiiRcvService.js';

export class ImportarComprasRcv {
  /**
   * @param {import('../../domain/gastos/IGastoRepository.js').IGastoRepository} gastoRepo
   * @param {{ produccion?: boolean }} [opts]
   */
  constructor(gastoRepo, { produccion = false } = {}) {
    this.gastoRepo = gastoRepo;
    this.auth = new SiiAuthService({ produccion });
    this.rcv = new SiiRcvService({ auth: this.auth, produccion });
  }

  /**
   * @param {{
   *   rutEmpresa: string,  // RUT sin DV
   *   dvEmpresa: string,
   *   periodo: string,     // AAAAMM (ej. '202503')
   *   tipoDte?: number,    // 0 = todos
   * }} params
   * @returns {Promise<{ insertados: number, duplicados: number, total: number }>}
   */
  async ejecutar({ rutEmpresa, dvEmpresa, periodo, tipoDte = 0 }) {
    const compras = await this.rcv.listarCompras({ rutEmpresa, dvEmpresa, periodo, tipoDte });

    if (compras.length === 0) {
      return { insertados: 0, duplicados: 0, total: 0 };
    }

    const resultado = await this.gastoRepo.importarLote(compras);
    return { ...resultado, total: compras.length };
  }
}
