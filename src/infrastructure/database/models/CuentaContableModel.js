import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const CuentaContableModel = sequelize.define('CuentaContable', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  codigo: { type: DataTypes.STRING(30), allowNull: false, unique: true },
  nombre: { type: DataTypes.STRING(200), allowNull: false },
  tipo: {
    type: DataTypes.ENUM('activo', 'pasivo', 'patrimonio', 'ingreso', 'costo', 'gasto'),
    allowNull: false,
  },
  naturaleza: {
    type: DataTypes.ENUM('deudora', 'acreedora'),
    allowNull: false,
  },
  nivel: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  codigoPadre: { type: DataTypes.STRING(30), allowNull: true, defaultValue: null },
  esDetalle: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  activa: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
}, {
  tableName: 'cuentas_contables',
  timestamps: true,
  underscored: true,
});

export default CuentaContableModel;
