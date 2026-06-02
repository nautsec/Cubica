import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const LineaCotizacionModel = sequelize.define('LineaCotizacion', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  cotizacionId: { type: DataTypes.INTEGER, allowNull: false },
  productoId: { type: DataTypes.INTEGER, allowNull: true },
  descripcion: { type: DataTypes.TEXT, allowNull: false },
  cantidad: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  precioUnitario: { type: DataTypes.INTEGER, allowNull: false },
  descuento: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  subtotalLinea: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
}, {
  tableName: 'lineas_cotizacion',
  timestamps: true,
  underscored: true,
});

export default LineaCotizacionModel;
