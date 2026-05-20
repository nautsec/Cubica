import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const HistorialLaboralModel = sequelize.define('HistorialLaboral', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  empleadoId: { 
    type: DataTypes.INTEGER, 
    allowNull: false,
    field: 'empleado_id'
  },
  campoModificado: { 
    type: DataTypes.STRING(50), 
    allowNull: false,
    field: 'campo_modificado' // sueldoBase, cargo, departamento, etc.
  },
  valorAntiguo: { 
    type: DataTypes.TEXT, 
    allowNull: true,
    field: 'valor_antiguo'
  },
  valorNuevo: { 
    type: DataTypes.TEXT, 
    allowNull: true,
    field: 'valor_nuevo'
  },
  fechaCambio: { 
    type: DataTypes.DATE, 
    allowNull: false, 
    defaultValue: DataTypes.NOW,
    field: 'fecha_cambio'
  },
  motivo: { type: DataTypes.STRING(250), allowNull: true },
  modificadoPor: { 
    type: DataTypes.INTEGER, 
    allowNull: true,
    field: 'modificado_por'
  },
}, {
  tableName: 'historial_laboral',
  timestamps: true,
  underscored: true,
});

export default HistorialLaboralModel;
