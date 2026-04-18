import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const OportunidadModel = sequelize.define('Oportunidad', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  clienteId: { type: DataTypes.INTEGER, allowNull: false },
  titulo: { type: DataTypes.STRING(200), allowNull: false },
  descripcion: { type: DataTypes.TEXT, allowNull: true },
  valorEstimado: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  etapa: {
    type: DataTypes.ENUM(
      'prospecto', 'calificacion', 'propuesta', 'negociacion', 'cerrada_ganada', 'cerrada_perdida'
    ),
    allowNull: false,
    defaultValue: 'prospecto',
  },
  probabilidad: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  fechaCierreEstimada: { type: DataTypes.DATEONLY, allowNull: true },
  responsable: { type: DataTypes.STRING(150), allowNull: true },
  notas: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'oportunidades',
  timestamps: true,
  underscored: true,
});

export default OportunidadModel;
