import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const DocumentoGeneradoModel = sequelize.define('DocumentoGenerado', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  tipo: {
    type: DataTypes.ENUM(
      'factura',
      'boleta',
      'cotizacion',
      'orden_compra',
      'liquidacion_sueldo',
    ),
    allowNull: false,
  },
  referenciaId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'referencia_id',
  },
  referenciaNombre: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'referencia_nombre',
  },
  contenidoHtml: {
    type: DataTypes.TEXT,
    allowNull: false,
    field: 'contenido_html',
  },
  generadoPor: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'generado_por',
  },
  generadoEn: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'generado_en',
  },
}, {
  tableName: 'documentos_generados',
  timestamps: true,
  underscored: true,
});

export default DocumentoGeneradoModel;
