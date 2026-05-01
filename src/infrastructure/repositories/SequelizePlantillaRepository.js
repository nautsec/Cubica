import { IPlantillaRepository } from '../../domain/admin/IPlantillaRepository.js';
import { PlantillaDocumento } from '../../domain/admin/PlantillaDocumento.js';
import PlantillaDocumentoModel from '../database/models/PlantillaDocumentoModel.js';
import sequelize from '../database/connection.js';

export class SequelizePlantillaRepository extends IPlantillaRepository {
  #toEntity(model) {
    return new PlantillaDocumento(model.toJSON());
  }

  async listar() {
    const rows = await PlantillaDocumentoModel.findAll({
      order: [['tipo', 'ASC'], ['nombre', 'ASC']],
    });
    return rows.map((r) => this.#toEntity(r));
  }

  async buscarPorId(id) {
    const model = await PlantillaDocumentoModel.findByPk(id);
    return model ? this.#toEntity(model) : null;
  }

  async guardar(plantilla) {
    const created = await PlantillaDocumentoModel.create({
      tipo: plantilla.tipo,
      nombre: plantilla.nombre,
      contenidoEjs: plantilla.contenidoEjs,
      rutaOdt: plantilla.rutaOdt,
      esDefault: plantilla.esDefault,
      activa: plantilla.activa,
    });
    return this.#toEntity(created);
  }

  async actualizar(id, datos) {
    const camposPermitidos = ['tipo', 'nombre', 'contenidoEjs', 'rutaOdt', 'esDefault', 'activa'];
    const payload = {};
    for (const campo of camposPermitidos) {
      if (Object.prototype.hasOwnProperty.call(datos, campo)) {
        payload[campo] = datos[campo];
      }
    }
    const [affectedCount, [updated]] = await PlantillaDocumentoModel.update(payload, {
      where: { id },
      returning: true,
    });
    if (affectedCount === 0) return null;
    return this.#toEntity(updated);
  }

  async establecerDefault(id, tipo) {
    await sequelize.transaction(async (t) => {
      // Desmarcar todas las del mismo tipo
      await PlantillaDocumentoModel.update(
        { esDefault: false },
        { where: { tipo }, transaction: t }
      );
      // Marcar la seleccionada
      await PlantillaDocumentoModel.update(
        { esDefault: true },
        { where: { id }, transaction: t }
      );
    });
  }
}
