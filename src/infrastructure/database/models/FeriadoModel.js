import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const FeriadoModel = sequelize.define('Feriado', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  fecha: { type: DataTypes.DATEONLY, allowNull: false, unique: true },
  descripcion: { type: DataTypes.STRING(200), allowNull: false },
  tipo: {
    type: DataTypes.ENUM('irrenunciable', 'civil', 'religioso', 'especifico'),
    allowNull: false,
    defaultValue: 'civil',
  },
  esIrrenunciable: { 
    type: DataTypes.BOOLEAN, 
    allowNull: false, 
    defaultValue: false,
    field: 'es_irrenunciable'
  },
}, {
  tableName: 'feriados',
  timestamps: true,
  underscored: true,
});

export default FeriadoModel;
