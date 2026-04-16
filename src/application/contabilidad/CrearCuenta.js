import { CuentaContable } from '../../domain/contabilidad/CuentaContable.js';

export class CrearCuenta {
  /** @param {import('../../domain/contabilidad/ICuentaRepository.js').ICuentaRepository} repo */
  constructor(repo) {
    this.repo = repo;
  }

  /**
   * @param {{ codigo: string, nombre: string, tipo: string,
   *           nivel?: number, codigoPadre?: string, esDetalle?: boolean }} dto
   */
  async ejecutar(dto) {
    const existente = await this.repo.buscarPorCodigo(dto.codigo);
    if (existente) {
      throw new Error(`Ya existe una cuenta con el código "${dto.codigo}".`);
    }

    const cuenta = new CuentaContable({
      codigo: dto.codigo.trim(),
      nombre: dto.nombre.trim(),
      tipo: dto.tipo,
      nivel: Number(dto.nivel) || 1,
      codigoPadre: dto.codigoPadre?.trim() || null,
      esDetalle: dto.esDetalle === true || dto.esDetalle === 'true' || dto.esDetalle === 'on',
    });

    return this.repo.guardar(cuenta);
  }
}
