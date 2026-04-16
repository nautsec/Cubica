/**
 * Contrato (Port) para el repositorio de empleados.
 * La infraestructura debe implementar esta interfaz.
 */
export class IEmpleadoRepository {
  /** @param {import('./Empleado.js').Empleado} empleado @returns {Promise<import('./Empleado.js').Empleado>} */
  async guardar(empleado) { throw new Error('Not implemented'); }

  /** @param {string|number} id @returns {Promise<import('./Empleado.js').Empleado|null>} */
  async buscarPorId(id) { throw new Error('Not implemented'); }

  /** @param {object} filtros @returns {Promise<import('./Empleado.js').Empleado[]>} */
  async listar(filtros) { throw new Error('Not implemented'); }

  /** @param {string|number} id */
  async eliminar(id) { throw new Error('Not implemented'); }

  /** @returns {Promise<number>} Cantidad total de registros (para generar siguiente código) */
  async contarTotal() { throw new Error('Not implemented'); }
}
