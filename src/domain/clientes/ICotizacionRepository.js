/**
 * ICotizacionRepository.js — Contrato (puerto) para el repositorio de Cotizaciones
 * La capa de dominio no depende de Sequelize ni de ninguna DB concreta.
 */
export class ICotizacionRepository {
  /** @param {import('./Cotizacion.js').Cotizacion} cotizacion @returns {Promise<import('./Cotizacion.js').Cotizacion>} */
  async guardar(cotizacion) { throw new Error('No implementado'); }

  /** @param {string|number} id @returns {Promise<import('./Cotizacion.js').Cotizacion|null>} */
  async buscarPorId(id) { throw new Error('No implementado'); }

  /** @param {object} [filtros] @returns {Promise<import('./Cotizacion.js').Cotizacion[]>} */
  async listar(filtros) { throw new Error('No implementado'); }

  /** @returns {Promise<string>} Próximo número correlativo ej. "COT-00042" */
  async siguienteNumero() { throw new Error('No implementado'); }
}
