import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const IntegracionModel = sequelize.define('Integracion', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(150), allowNull: false },
  descripcion: { type: DataTypes.TEXT, allowNull: true },
  apiKey: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'api_key',
  },
  permisos: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    allowNull: false,
    defaultValue: [],
  },
  activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  creadoPor: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'creado_por',
  },
  ultimoUso: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'ultimo_uso',
  },
}, {
  tableName: 'integraciones',
  createdAt: 'creado_en',
  updatedAt: 'actualizado_en',
});

export default IntegracionModel;
