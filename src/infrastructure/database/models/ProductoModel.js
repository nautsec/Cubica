import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const ProductoModel = sequelize.define('Producto', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  codigo: { type: DataTypes.STRING(50), allowNull: false, unique: true },
  nombre: { type: DataTypes.STRING(200), allowNull: false },
  descripcion: { type: DataTypes.TEXT, allowNull: true },
  unidad: {
    type: DataTypes.ENUM('unidad', 'kg', 'lt', 'm', 'm2', 'caja', 'otro'),
    allowNull: false,
    defaultValue: 'unidad',
  },
  categoria: { type: DataTypes.STRING(100), allowNull: true },
  precioCompra: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  precioVenta: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  stockActual: { type: DataTypes.DECIMAL(12, 3), allowNull: false, defaultValue: 0 },
  stockMinimo: { type: DataTypes.DECIMAL(12, 3), allowNull: false, defaultValue: 0 },
  activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
}, {
  tableName: 'productos',
  timestamps: true,
  underscored: true,
});

export default ProductoModel;
