import { ClienteInvalidoError } from '../../domain/clientes/errors/ClienteInvalidoError.js';

export class ActualizarCliente {
  /** @param {import('../../domain/clientes/IClienteRepository.js').IClienteRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {string|number} id
   * @param {{ nombre?: string, rut?: string, tipo?: string, giro?: string,
   *           email?: string, telefono?: string, direccion?: string,
   *           comuna?: string, region?: string, contacto?: string,
   *           estado?: string, notas?: string }} dto
   */
  async ejecutar(id, dto) {
    const cliente = await this.repo.buscarPorId(id);
    if (!cliente) throw new Error('Cliente no encontrado');

    if (dto.nombre !== undefined) cliente.nombre = dto.nombre;
    if (dto.rut !== undefined) cliente.rut = dto.rut || null;
    if (dto.tipo !== undefined) cliente.tipo = dto.tipo;
    if (dto.giro !== undefined) cliente.giro = dto.giro || null;
    if (dto.email !== undefined) cliente.email = dto.email || null;
    if (dto.telefono !== undefined) cliente.telefono = dto.telefono || null;
    if (dto.direccion !== undefined) cliente.direccion = dto.direccion || null;
    if (dto.comuna !== undefined) cliente.comuna = dto.comuna || null;
    if (dto.region !== undefined) cliente.region = dto.region || null;
    if (dto.contacto !== undefined) cliente.contacto = dto.contacto || null;
    if (dto.estado !== undefined) cliente.estado = dto.estado;
    if (dto.notas !== undefined) cliente.notas = dto.notas || null;

    cliente.validar();

    // Validar RUT único excluyendo el propio
    if (cliente.rut) {
      const existente = await this.repo.buscarPorRut(cliente.rut);
      if (existente && String(existente.id) !== String(id)) {
        throw new ClienteInvalidoError(`Ya existe otro cliente con el RUT ${cliente.rut}.`);
      }
    }

    return this.repo.guardar(cliente);
  }
}
