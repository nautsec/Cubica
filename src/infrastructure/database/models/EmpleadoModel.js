import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const EmpleadoModel = sequelize.define('Empleado', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  codigo: { type: DataTypes.STRING(20), allowNull: true, unique: true },
  rut: { type: DataTypes.STRING(12), allowNull: true, unique: true },
  nombre: { type: DataTypes.STRING(100), allowNull: false },
  apellidoPaterno: { type: DataTypes.STRING(100), allowNull: false },
  apellidoMaterno: { type: DataTypes.STRING(100), allowNull: true },
  email: { type: DataTypes.STRING(200), allowNull: false, unique: true },
  telefono: { type: DataTypes.STRING(20), allowNull: true },
  cargo: { type: DataTypes.STRING(150), allowNull: false },
  departamento: { type: DataTypes.STRING(100), allowNull: false },
  fechaIngreso: { type: DataTypes.DATEONLY, allowNull: false },
  fechaSalida: { type: DataTypes.DATEONLY, allowNull: true },
  estado: {
    type: DataTypes.ENUM('activo', 'inactivo', 'licencia'),
    allowNull: false,
    defaultValue: 'activo',
  },
  tipoContrato: {
    type: DataTypes.ENUM('indefinido', 'plazo_fijo', 'honorarios'),
    allowNull: false,
    defaultValue: 'indefinido',
  },
  sueldoBase: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
}, {
  tableName: 'empleados',
  timestamps: true,
  underscored: true,
});

export default EmpleadoModel;
