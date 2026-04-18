import { IConfiguracionRepository } from '../../domain/admin/IConfiguracionRepository.js';
import { Configuracion } from '../../domain/admin/Configuracion.js';
import ConfiguracionModel from '../database/models/ConfiguracionModel.js';

export class SequelizeConfiguracionRepository extends IConfiguracionRepository {
  #toEntity(model) {
    const raw = model.toJSON();
    return new Configuracion(raw.clave, raw.valor, raw.descripcion ?? null);
  }

  async obtener() {
    const rows = await ConfiguracionModel.findAll({ order: [['clave', 'ASC']] });
    return rows.map((r) => this.#toEntity(r));
  }

  async actualizarClave(clave, valor) {
    const [record] = await ConfiguracionModel.upsert({ clave, valor }, { returning: true });
    return this.#toEntity(record);
  }
}
