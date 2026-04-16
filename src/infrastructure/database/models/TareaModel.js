import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const TareaModel = sequelize.define('Tarea', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  proyectoId: { type: DataTypes.INTEGER, allowNull: false },
  titulo: { type: DataTypes.STRING(200), allowNull: false },
  descripcion: { type: DataTypes.TEXT, allowNull: true },
  estado: {
    type: DataTypes.ENUM('pendiente', 'en_progreso', 'completada'),
    allowNull: false,
    defaultValue: 'pendiente',
  },
  fechaVencimiento: { type: DataTypes.DATEONLY, allowNull: true },
  responsable: { type: DataTypes.STRING(150), allowNull: true },
  horasEstimadas: { type: DataTypes.DECIMAL(8, 2), allowNull: false, defaultValue: 0 },
  horasReales: { type: DataTypes.DECIMAL(8, 2), allowNull: false, defaultValue: 0 },
  empleadoId: { type: DataTypes.INTEGER, allowNull: true },
  costoHora: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
}, {
  tableName: 'tareas',
  timestamps: true,
  underscored: true,
});

export default TareaModel;
