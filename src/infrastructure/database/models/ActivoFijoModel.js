import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const ActivoFijoModel = sequelize.define('ActivoFijo', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(200), allowNull: false },
  descripcion: { type: DataTypes.TEXT, allowNull: true },
  categoria: { type: DataTypes.STRING(100), allowNull: true },
  valorCompra: { type: DataTypes.BIGINT, allowNull: false },
  valorResidual: { type: DataTypes.BIGINT, allowNull: false, defaultValue: 0 },
  fechaAdquisicion: { type: DataTypes.DATEONLY, allowNull: false },
  vidaUtilMeses: { type: DataTypes.INTEGER, allowNull: false },
  metodoDepreciacion: {
    type: DataTypes.ENUM('lineal', 'acelerada'),
    allowNull: false,
    defaultValue: 'lineal',
  },
  depreciacionAcumulada: { type: DataTypes.BIGINT, allowNull: false, defaultValue: 0 },
  activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
}, {
  tableName: 'activos_fijos',
  timestamps: true,
  underscored: true,
});

export default ActivoFijoModel;
