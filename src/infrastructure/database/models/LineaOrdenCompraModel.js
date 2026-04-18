import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const LineaOrdenCompraModel = sequelize.define('LineaOrdenCompra', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  ordenCompraId: { type: DataTypes.INTEGER, allowNull: false },
  descripcion: { type: DataTypes.STRING(500), allowNull: false },
  cantidad: { type: DataTypes.DECIMAL(10, 3), allowNull: false, defaultValue: 1 },
  precioUnitario: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  productoId: { type: DataTypes.INTEGER, allowNull: true },
}, {
  tableName: 'lineas_orden_compra',
  timestamps: false,
  underscored: true,
});

export default LineaOrdenCompraModel;
