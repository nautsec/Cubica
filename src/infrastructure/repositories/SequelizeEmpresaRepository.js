import { IEmpresaRepository } from '../../domain/admin/IEmpresaRepository.js';
import { Empresa } from '../../domain/admin/Empresa.js';
import EmpresaModel from '../database/models/EmpresaModel.js';

export class SequelizeEmpresaRepository extends IEmpresaRepository {
  #toEntity(model) {
    return new Empresa(model.toJSON());
  }

  async obtener() {
    const model = await EmpresaModel.findByPk(1);
    return model ? this.#toEntity(model) : null;
  }

  async actualizar(datos) {
    // Model.upsert() devuelve [instance, created] — no [affectedRows, [instances]]
    const [record] = await EmpresaModel.upsert(
      { ...datos, id: 1 },
      { returning: true }
    );
    return this.#toEntity(record);
  }
}
