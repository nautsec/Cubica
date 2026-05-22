import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const RolPermisoModel = sequelize.define('RolPermiso', {
  rolId: { type: DataTypes.INTEGER, primaryKey: true, field: 'rol_id' },
  permisoId: { type: DataTypes.INTEGER, primaryKey: true, field: 'permiso_id' }
}, { tableName: 'rol_permisos', timestamps: false });

export default RolPermisoModel;
