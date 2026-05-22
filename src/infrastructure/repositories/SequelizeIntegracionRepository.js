import { IIntegracionRepository } from '../../domain/integraciones/IIntegracionRepository.js';
import { Integracion } from '../../domain/integraciones/Integracion.js';
import IntegracionModel from '../database/models/IntegracionModel.js';

const toEntity = (m) => {
  const entity = new Integracion({
    id: m.id,
    nombre: m.nombre,
    descripcion: m.descripcion,
    apiKey: m.apiKey,
    permisos: m.permisos ?? [],
    activo: m.activo,
    creadoPor: m.creadoPor,
    creadoEn: m.creado_en,
    ultimoUso: m.ultimoUso,
  });
  if (m.creador) {
    entity.creadorNombre = m.creador.nombre;
  }
  return entity;
};

export class SequelizeIntegracionRepository extends IIntegracionRepository {
  async listar() {
    const rows = await IntegracionModel.findAll({ 
      include: [{ model: (await import('../database/models/UsuarioModel.js')).default, as: 'creador', attributes: ['nombre'] }],
      order: [['creado_en', 'DESC']] 
    });
    return rows.map(toEntity);
  }

  async buscarPorId(id) {
    const m = await IntegracionModel.findByPk(id);
    return m ? toEntity(m) : null;
  }

  async guardar(integracion) {
    if (integracion.id) {
      await IntegracionModel.update({
        nombre: integracion.nombre,
        descripcion: integracion.descripcion,
        apiKey: integracion.apiKey,
        permisos: integracion.permisos,
        activo: integracion.activo,
        ultimoUso: integracion.ultimoUso,
      }, { where: { id: integracion.id } });
      return integracion;
    }

    const created = await IntegracionModel.create({
      nombre: integracion.nombre,
      descripcion: integracion.descripcion,
      apiKey: integracion.apiKey,
      permisos: integracion.permisos,
      activo: integracion.activo,
      creadoPor: integracion.creadoPor,
    });
    integracion.id = created.id;
    return integracion;
  }

  async eliminar(id) {
    await IntegracionModel.destroy({ where: { id } });
  }
}
