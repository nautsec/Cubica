import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const GastoModel = sequelize.define('Gasto', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  rutProveedor: { type: DataTypes.STRING(12), allowNull: false },
  nombreProveedor: { type: DataTypes.STRING(200), allowNull: false },
  tipoDte: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 33 },
  folio: { type: DataTypes.INTEGER, allowNull: false },
  fechaEmision: { type: DataTypes.DATEONLY, allowNull: false },
  montoNeto: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  montoIva: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  montoExento: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  montoTotal: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  estadoRcv: {
    type: DataTypes.ENUM('REGISTRO', 'PENDIENTE', 'NO_INCLUIR'),
    allowNull: false,
    defaultValue: 'REGISTRO',
  },
  categoria: { type: DataTypes.STRING(100), allowNull: true },
  descripcion: { type: DataTypes.TEXT, allowNull: true },
  proyectoId: { type: DataTypes.INTEGER, allowNull: true },
  cuentaContableId: { type: DataTypes.INTEGER, allowNull: true },
  origen: {
    type: DataTypes.ENUM('manual', 'sii_rcv', 'csv'),
    allowNull: false,
    defaultValue: 'manual',
  },
  fechaAcuse: { type: DataTypes.DATEONLY, allowNull: true },
  periodoRcv: { type: DataTypes.STRING(6), allowNull: true },
  proveedorId: { type: DataTypes.INTEGER, allowNull: true },
  fechaRecepcion: { type: DataTypes.DATE, allowNull: true },
  tipoCompra: { type: DataTypes.STRING(50), allowNull: true },
  ivaNoRecuperable: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  documentoId: { type: DataTypes.INTEGER, allowNull: true, field: 'documento_id' },
}, {
  tableName: 'gastos',
  timestamps: true,
  underscored: true,
});

export default GastoModel;
