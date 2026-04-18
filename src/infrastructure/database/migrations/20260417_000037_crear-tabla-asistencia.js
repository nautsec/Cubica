import { DataTypes } from 'sequelize';

export async function up(queryInterface) {
  await queryInterface.createTable('asistencia', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    empleado_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'empleados', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    fecha: { type: DataTypes.DATEONLY, allowNull: false },
    tipo: {
      type: DataTypes.ENUM('presente', 'ausente', 'licencia_medica', 'vacaciones', 'feriado', 'permiso'),
      allowNull: false,
      defaultValue: 'presente',
    },
    horas_extra: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    observaciones: { type: DataTypes.TEXT, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  // Unicidad por empleado + fecha (un registro por día)
  await queryInterface.addIndex('asistencia', ['empleado_id', 'fecha'], {
    unique: true,
    name: 'asistencia_empleado_fecha_unique',
  });
  await queryInterface.addIndex('asistencia', ['fecha'], { name: 'asistencia_fecha_idx' });
}

export async function down(queryInterface) {
  await queryInterface.dropTable('asistencia');
}
