import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const AsientoContableModel = sequelize.define('AsientoContable', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  numero: { type: DataTypes.STRING(20), allowNull: true, unique: true },
  fecha: { type: DataTypes.DATEONLY, allowNull: false },
  concepto: { type: DataTypes.STRING(500), allowNull: false },
  estado: {
    type: DataTypes.ENUM('borrador', 'confirmado'),
    allowNull: false,
    defaultValue: 'borrador',
  },
  tipo: {
    type: DataTypes.ENUM('diario', 'ajuste', 'apertura', 'cierre'),
    allowNull: false,
    defaultValue: 'diario',
  },
  periodo: { type: DataTypes.STRING(7), allowNull: false, comment: 'Formato YYYY-MM' },
  facturaId: { type: DataTypes.INTEGER, allowNull: true },
  gastoId: { type: DataTypes.INTEGER, allowNull: true },
}, {
  tableName: 'asientos_contables',
  timestamps: true,
  underscored: true,
});

export default AsientoContableModel;
