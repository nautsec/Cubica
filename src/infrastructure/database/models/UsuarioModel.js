import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const UsuarioModel = sequelize.define('Usuario', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(100), allowNull: false },
  email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
  passwordHash: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'password_hash',
  },
  rol: {
    type: DataTypes.ENUM('administracion', 'contador', 'comercial', 'rrhh', 'bodega', 'operaciones'),
    allowNull: false,
    defaultValue: 'operaciones',
  },
  esSuperAdmin: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'es_super_admin' },
  activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  ultimoAcceso: { type: DataTypes.DATE, allowNull: true, field: 'ultimo_acceso' },
}, {
  tableName: 'usuarios',
  createdAt: 'creado_en',
  updatedAt: 'actualizado_en',
});

export default UsuarioModel;
