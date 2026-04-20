import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

/**
 * Modelo: Isapre (Institución de Salud Previsional)
 * Almacena las Isapres vigentes en Chile.
 */
const IsapreModel = sequelize.define('Isapre', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  codigo: { type: DataTypes.STRING(15), allowNull: false, unique: true },
  nombre: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  estado: {
    type: DataTypes.ENUM('activa', 'inactiva'),
    allowNull: false,
    defaultValue: 'activa',
  },
}, {
  tableName: 'isapres',
  timestamps: true,
  underscored: true,
});

export default IsapreModel;
