import { DataTypes } from 'sequelize';

export async function up(queryInterface) {
  await queryInterface.createTable('liquidaciones', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    empleado_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'empleados', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    periodo: { type: DataTypes.STRING(6), allowNull: false }, // AAAAMM
    // Haberes
    sueldo_base: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    dias_trabajados: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    dias_habiles: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 30 },
    horas_extra: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    valor_hora_extra: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    bono_produccion: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    bono_asistencia: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    otros_haberes: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    // Descuentos
    tasa_afp: { type: DataTypes.DECIMAL(5, 4), allowNull: false, defaultValue: 0.1000 },
    monto_afp: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    tasa_salud: { type: DataTypes.DECIMAL(5, 4), allowNull: false, defaultValue: 0.0700 },
    monto_salud: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    monto_impuesto: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    otros_descuentos: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    // Totales
    total_haberes: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    total_descuentos: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    monto_liquido: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    // Control
    estado: {
      type: DataTypes.ENUM('borrador', 'emitida', 'pagada'),
      allowNull: false,
      defaultValue: 'borrador',
    },
    fecha_pago: { type: DataTypes.DATEONLY, allowNull: true },
    notas: { type: DataTypes.TEXT, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  // Unicidad por empleado + período (una liquidación por mes)
  await queryInterface.addIndex('liquidaciones', ['empleado_id', 'periodo'], {
    unique: true,
    name: 'liquidaciones_empleado_periodo_unique',
  });
  await queryInterface.addIndex('liquidaciones', ['periodo'], { name: 'liquidaciones_periodo_idx' });
  await queryInterface.addIndex('liquidaciones', ['estado'], { name: 'liquidaciones_estado_idx' });
}

export async function down(queryInterface) {
  await queryInterface.dropTable('liquidaciones');
}
