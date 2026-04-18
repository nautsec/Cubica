import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const ProveedorModel = sequelize.define('Proveedor', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  rut: { type: DataTypes.STRING(12), allowNull: false, unique: true },
  razonSocial: { type: DataTypes.STRING(200), allowNull: false },
  nombreFantasia: { type: DataTypes.STRING(200), allowNull: true },
  giro: { type: DataTypes.STRING(200), allowNull: true },
  tipoPersona: {
    type: DataTypes.ENUM('persona_natural', 'persona_juridica'),
    allowNull: false,
    defaultValue: 'persona_juridica',
  },
  email: { type: DataTypes.STRING(150), allowNull: true },
  telefono: { type: DataTypes.STRING(30), allowNull: true },
  sitioWeb: { type: DataTypes.STRING(200), allowNull: true },
  direccion: { type: DataTypes.STRING(250), allowNull: true },
  comuna: { type: DataTypes.STRING(100), allowNull: true },
  ciudad: { type: DataTypes.STRING(100), allowNull: true },
  region: { type: DataTypes.STRING(100), allowNull: true },
  condicionPago: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 30 },
  cuentaContableId: { type: DataTypes.INTEGER, allowNull: true },
  activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  notas: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'proveedores',
  timestamps: true,
  underscored: true,
});

export default ProveedorModel;
