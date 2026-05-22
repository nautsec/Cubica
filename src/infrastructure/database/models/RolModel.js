import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const RolModel = sequelize.define('Rol', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  descripcion: { type: DataTypes.STRING(255), allowNull: true },
  esSistema: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'es_sistema' }
}, {
  tableName: 'roles',
  createdAt: 'creado_en',
  updatedAt: 'actualizado_en'
});

export default RolModel;
