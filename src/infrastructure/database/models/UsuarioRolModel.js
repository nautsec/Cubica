import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const UsuarioRolModel = sequelize.define('UsuarioRol', {
  usuarioId: { type: DataTypes.INTEGER, primaryKey: true, field: 'usuario_id' },
  rolId: { type: DataTypes.INTEGER, primaryKey: true, field: 'rol_id' }
}, { tableName: 'usuario_roles', timestamps: false });

export default UsuarioRolModel;
