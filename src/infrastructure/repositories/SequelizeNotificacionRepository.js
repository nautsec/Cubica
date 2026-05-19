import { Op } from 'sequelize';
import { INotificacionRepository } from '../../domain/admin/INotificacionRepository.js';
import { Notificacion } from '../../domain/admin/Notificacion.js';
import NotificacionModel from '../database/models/NotificacionModel.js';

const toEntity = (m) => new Notificacion({
  id: m.id,
  titulo: m.titulo,
  mensaje: m.mensaje,
  tipo: m.tipo,
  leida: m.leida,
  vinculo: m.vinculo,
  usuarioId: m.usuarioId,
  creadoEn: m.creado_en,
  actualizadoEn: m.actualizado_en,
});

export class SequelizeNotificacionRepository extends INotificacionRepository {
  async guardar(notificacion) {
    const data = {
      titulo: notificacion.titulo,
      mensaje: notificacion.mensaje,
      tipo: notificacion.tipo,
      leida: notificacion.leida,
      vinculo: notificacion.vinculo,
      usuarioId: notificacion.usuarioId,
    };

    if (notificacion.id) {
      await NotificacionModel.update(data, { where: { id: notificacion.id } });
      return notificacion;
    }

    const created = await NotificacionModel.create(data);
    notificacion.id = created.id;
    return notificacion;
  }

  async listarRecientes(usuarioId, limite = 5) {
    const where = {
      leida: false,
      [Op.or]: [
        { usuarioId: usuarioId },
        { usuarioId: null }
      ]
    };

    const rows = await NotificacionModel.findAll({
      where,
      limit: limite,
      order: [['creado_en', 'DESC']]
    });

    return rows.map(toEntity);
  }

  async obtenerPorId(id) {
    const row = await NotificacionModel.findByPk(id);
    return row ? toEntity(row) : null;
  }

  async marcarComoLeida(id) {
    await NotificacionModel.update({ leida: true }, { where: { id } });
  }

  async contarNoLeidas(usuarioId) {
    const where = {
      leida: false,
      [Op.or]: [
        { usuarioId: usuarioId },
        { usuarioId: null }
      ]
    };
    return await NotificacionModel.count({ where });
  }
}
