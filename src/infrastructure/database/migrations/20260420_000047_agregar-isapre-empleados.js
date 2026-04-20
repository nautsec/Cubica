import { DataTypes } from 'sequelize';

/**
 * Migración 000047 — Ampliar tabla empleados con datos Isapre
 * Agrega campos para gestionar previsión de salud (Fonasa/Isapre).
 */
export async function up(queryInterface) {
  // 1. Agregar tipo de previsión (Fonasa o Isapre)
  await queryInterface.addColumn('empleados', 'tipo_prevision', {
    type: DataTypes.ENUM('fonasa', 'isapre'),
    allowNull: false,
    defaultValue: 'fonasa',
  });

  // 2. Relación con Isapre (opcional, solo si tipo_prevision = 'isapre')
  await queryInterface.addColumn('empleados', 'isapre_id', {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: 'isapres', key: 'id' },
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
  });

  // 3. Nombre del plan contratado (ej: "Plan 500", "Plan 1000 UF")
  await queryInterface.addColumn('empleados', 'plan_isapre', {
    type: DataTypes.STRING(150),
    allowNull: true,
  });

  // 4. Cotización pactada (puede ser % o monto fijo en CLP)
  //    - Si es %, almacenar como DECIMAL (ej: 0.0850 = 8.5%)
  //    - Si es monto fijo, almacenar en CLP (INTEGER)
  //    Para simplicidad, usar DECIMAL y asumir que es % del sueldo imponible
  await queryInterface.addColumn('empleados', 'cotizacion_pactada_isapre', {
    type: DataTypes.DECIMAL(6, 4),
    allowNull: true,
    comment: 'Porcentaje de cotización Isapre (ej: 0.0850 = 8.5%). Mínimo legal 7%',
  });

  // 5. Monto fijo adicional UF (opcional, para planes con copago fijo)
  await queryInterface.addColumn('empleados', 'cotizacion_uf_isapre', {
    type: DataTypes.DECIMAL(6, 2),
    allowNull: true,
    comment: 'Monto fijo adicional en UF (ej: 1.50 UF)',
  });

  // Migrar datos existentes: si previsionSalud != 'Fonasa' → tipo_prevision = 'isapre'
  await queryInterface.sequelize.query(`
    UPDATE empleados 
    SET tipo_prevision = 'isapre' 
    WHERE prevision_salud IS NOT NULL 
      AND LOWER(prevision_salud) != 'fonasa'
  `);
}

export async function down(queryInterface) {
  await queryInterface.removeColumn('empleados', 'cotizacion_uf_isapre');
  await queryInterface.removeColumn('empleados', 'cotizacion_pactada_isapre');
  await queryInterface.removeColumn('empleados', 'plan_isapre');
  await queryInterface.removeColumn('empleados', 'isapre_id');
  await queryInterface.removeColumn('empleados', 'tipo_prevision');
}
