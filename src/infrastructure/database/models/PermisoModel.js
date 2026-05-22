import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const PermisoModel = sequelize.define('Permiso', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  codigo: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  modulo: { type: DataTypes.STRING(50), allowNull: false },
  descripcion: { type: DataTypes.STRING(255), allowNull: true }
}, {
  tableName: 'permisos',
  timestamps: false
});

export default PermisoModel;
