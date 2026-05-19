import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const NotificacionModel = sequelize.define('Notificacion', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  titulo: { type: DataTypes.STRING(100), allowNull: false },
  mensaje: { type: DataTypes.TEXT, allowNull: false },
  tipo: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'info',
  },
  leida: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  vinculo: { type: DataTypes.STRING(255), allowNull: true },
  usuarioId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'usuario_id',
  },
}, {
  tableName: 'notificaciones',
  underscored: true,
  createdAt: 'creado_en',
  updatedAt: 'actualizado_en',
});

export default NotificacionModel;
