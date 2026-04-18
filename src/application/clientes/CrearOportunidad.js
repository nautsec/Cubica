import { Oportunidad } from '../../domain/clientes/Oportunidad.js';

export class CrearOportunidad {
  /**
   * @param {import('../../domain/clientes/IOportunidadRepository.js').IOportunidadRepository} repo
   * @param {import('../../domain/clientes/IClienteRepository.js').IClienteRepository} clienteRepo
   */
  constructor(repo, clienteRepo) {
    this.repo = repo;
    this.clienteRepo = clienteRepo;
  }

  async ejecutar(dto) {
    const cliente = await this.clienteRepo.buscarPorId(dto.clienteId);
    if (!cliente) throw new Error('Cliente no encontrado.');
    if (cliente.estado !== 'activo') throw new Error('Solo se pueden crear oportunidades para clientes activos.');

    const oportunidad = new Oportunidad({
      clienteId: dto.clienteId,
      titulo: dto.titulo,
      descripcion: dto.descripcion || null,
      valorEstimado: dto.valorEstimado ? Math.round(Number(dto.valorEstimado)) : 0,
      etapa: dto.etapa || 'prospecto',
      probabilidad: dto.probabilidad ? Number(dto.probabilidad) : 0,
      fechaCierreEstimada: dto.fechaCierreEstimada || null,
      responsable: dto.responsable || null,
      notas: dto.notas || null,
    });

    return this.repo.guardar(oportunidad);
  }
}
