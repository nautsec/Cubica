import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const ClienteModel = sequelize.define('Cliente', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  codigo: { type: DataTypes.STRING(30), allowNull: false, unique: true },
  nombre: { type: DataTypes.STRING(200), allowNull: false },
  rut: { type: DataTypes.STRING(12), allowNull: true, unique: true },
  tipo: {
    type: DataTypes.ENUM('persona_natural', 'persona_juridica'),
    allowNull: false,
    defaultValue: 'persona_juridica',
  },
  giro: { type: DataTypes.TEXT, allowNull: true },
  email: { type: DataTypes.STRING(200), allowNull: true },
  telefono: { type: DataTypes.STRING(20), allowNull: true },
  direccion: { type: DataTypes.TEXT, allowNull: true },
  comuna: { type: DataTypes.STRING(100), allowNull: true },
  region: { type: DataTypes.STRING(100), allowNull: true },
  contacto: { type: DataTypes.STRING(150), allowNull: true },
  estado: {
    type: DataTypes.ENUM('activo', 'inactivo'),
    allowNull: false,
    defaultValue: 'activo',
  },
  notas: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'clientes',
  timestamps: true,
  underscored: true,
});

export default ClienteModel;
