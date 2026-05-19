import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const MovimientoBancarioModel = sequelize.define('MovimientoBancario', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  fecha: { type: DataTypes.DATEONLY, allowNull: false },
  descripcion: { type: DataTypes.STRING(500), allowNull: false },
  cargo: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  abono: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  saldo: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  tipo: {
    type: DataTypes.ENUM('cargo', 'abono'),
    allowNull: false,
  },
  conciliado: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  facturaId: { type: DataTypes.INTEGER, allowNull: true },
  gastoId: { type: DataTypes.INTEGER, allowNull: true },
  notas: { type: DataTypes.TEXT, allowNull: true },
  origen: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'csv_bci' },
  periodo: { type: DataTypes.STRING(6), allowNull: true },
  metodoConciliacion: {
    type: DataTypes.STRING(20),
    allowNull: true,
    field: 'metodo_conciliacion',
  },
  conciliadoPor: {
    type: DataTypes.STRING(50),
    allowNull: true,
    field: 'conciliado_por',
  },
  fechaConciliacion: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'fecha_conciliacion',
  },
}, {
  tableName: 'movimientos_bancarios',
  timestamps: true,
  underscored: true,
});

export default MovimientoBancarioModel;
