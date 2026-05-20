import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const LiquidacionModel = sequelize.define('Liquidacion', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  empleadoId: { type: DataTypes.INTEGER, allowNull: false },
  periodo: { type: DataTypes.STRING(6), allowNull: false },
  // Haberes
  sueldoBase: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  diasTrabajados: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  diasHabiles: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 30 },
  horasExtra: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  valorHoraExtra: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  bonoProduccion: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  bonoAsistencia: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  otrosHaberes: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  montoGratificacion: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  // Descuentos
  tasaAfp: { type: DataTypes.DECIMAL(5, 4), allowNull: false, defaultValue: 0.1000 },
  montoAfp: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  tasaSalud: { type: DataTypes.DECIMAL(5, 4), allowNull: false, defaultValue: 0.0700 },
  montoSalud: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  montoImpuesto: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  montoAfcEmpleado: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  montoAfcEmpleador: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  otrosDescuentos: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  // Totales
  totalHaberes: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  totalDescuentos: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  montoLiquido: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  // Control
  estado: {
    type: DataTypes.ENUM('borrador', 'emitida', 'pagada'),
    allowNull: false,
    defaultValue: 'borrador',
  },
  fechaPago: { type: DataTypes.DATEONLY, allowNull: true },
  notas: { type: DataTypes.TEXT, allowNull: true },
  documentoId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'documento_id',
  },
}, {
  tableName: 'liquidaciones',
  timestamps: true,
  underscored: true,
});

export default LiquidacionModel;
