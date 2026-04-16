import { Cliente } from '../../domain/clientes/Cliente.js';

export class CrearCliente {
  /** @param {import('../../domain/clientes/IClienteRepository.js').IClienteRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {{ codigo: string, nombre: string, rut?: string, tipo: string,
   *           giro?: string, email?: string, telefono?: string,
   *           direccion?: string, comuna?: string,
   *           contacto?: string, estado?: string, notas?: string }} dto
   */
  async ejecutar(dto) {
    const cliente = new Cliente({
      codigo: dto.codigo,
      nombre: dto.nombre,
      rut: dto.rut || null,
      tipo: dto.tipo,
      giro: dto.giro || null,
      email: dto.email || null,
      telefono: dto.telefono || null,
      direccion: dto.direccion || null,
      comuna: dto.comuna || null,
      contacto: dto.contacto || null,
      estado: dto.estado ?? 'activo',
      notas: dto.notas || null,
    });
    return this.repo.guardar(cliente);
  }
}
