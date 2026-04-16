import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const ProyectoModel = sequelize.define('Proyecto', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  codigo: { type: DataTypes.STRING(30), allowNull: false, unique: true },
  nombre: { type: DataTypes.STRING(200), allowNull: false },
  descripcion: { type: DataTypes.TEXT, allowNull: true },
  clienteId: { type: DataTypes.INTEGER, allowNull: true },
  clienteNombre: { type: DataTypes.STRING(200), allowNull: true },
  estado: {
    type: DataTypes.ENUM('planificado', 'activo', 'en_pausa', 'completado', 'cancelado'),
    allowNull: false,
    defaultValue: 'planificado',
  },
  presupuesto: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
  costoReal: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
  fechaInicio: { type: DataTypes.DATEONLY, allowNull: true },
  fechaFin: { type: DataTypes.DATEONLY, allowNull: true },
  cuentaContableId: { type: DataTypes.INTEGER, allowNull: true },
  facturaIds: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
}, {
  tableName: 'proyectos',
  timestamps: true,
  underscored: true,
});

export default ProyectoModel;
