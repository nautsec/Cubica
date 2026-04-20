import { DataTypes } from 'sequelize';

/**
 * Migración 000045 — Agregar relación AFP a tabla empleados
 * Reemplaza campo 'afp' (STRING) por 'afp_id' (FK a tabla afp).
 */
export async function up(queryInterface) {
  // 1. Agregar nueva columna afp_id
  await queryInterface.addColumn('empleados', 'afp_id', {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: 'afp', key: 'id' },
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
  });

  // 2. (Opcional) Migrar datos existentes: mapear nombres AFP a IDs
  // Si ya hay empleados con AFP como STRING, descomentar:
  /*
  const [afps] = await queryInterface.sequelize.query('SELECT id, nombre FROM afp');
  const mapeo = Object.fromEntries(afps.map(a => [a.nombre, a.id]));
  
  for (const [nombre, id] of Object.entries(mapeo)) {
    await queryInterface.sequelize.query(
      `UPDATE empleados SET afp_id = :id WHERE afp ILIKE :nombre`,
      { replacements: { id, nombre: `%${nombre}%` } }
    );
  }
  */

  // 3. Eliminar columna antigua 'afp' (STRING)
  // await queryInterface.removeColumn('empleados', 'afp');
  // ⚠️ Descomentar solo después de migrar datos
}

export async function down(queryInterface) {
  // Restaurar columna STRING si se eliminó
  // await queryInterface.addColumn('empleados', 'afp', { type: DataTypes.STRING(80), allowNull: true });
  
  await queryInterface.removeColumn('empleados', 'afp_id');
}
