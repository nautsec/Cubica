import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const AsistenciaModel = sequelize.define('Asistencia', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  empleadoId: { type: DataTypes.INTEGER, allowNull: false },
  fecha: { type: DataTypes.DATEONLY, allowNull: false },
  tipo: {
    type: DataTypes.ENUM('presente', 'ausente', 'licencia_medica', 'vacaciones', 'feriado', 'permiso'),
    allowNull: false,
    defaultValue: 'presente',
  },
  horasExtra: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  observaciones: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'asistencia',
  timestamps: true,
  underscored: true,
});

export default AsistenciaModel;
