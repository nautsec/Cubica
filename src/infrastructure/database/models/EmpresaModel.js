import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const EmpresaModel = sequelize.define('Empresa', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(200), allowNull: false },
  rut: { type: DataTypes.STRING(12), allowNull: false },
  giro: { type: DataTypes.STRING(300), allowNull: false },
  direccion: { type: DataTypes.STRING(300), allowNull: false },
  ciudad: { type: DataTypes.STRING(100), allowNull: false },
  comuna: { type: DataTypes.STRING(100), allowNull: false },
  telefono: { type: DataTypes.STRING(20), allowNull: true },
  email: { type: DataTypes.STRING(200), allowNull: false },
  logoUrl: { type: DataTypes.STRING(500), allowNull: true, field: 'logo_url' },
  sitioWeb: { type: DataTypes.STRING(300), allowNull: true, field: 'sitio_web' },
  region: { type: DataTypes.STRING(100), allowNull: true },
  representanteLegal: { type: DataTypes.STRING(200), allowNull: true, field: 'representante_legal' },
}, {
  tableName: 'empresa',
  timestamps: true,
  underscored: true,
});

export default EmpresaModel;
