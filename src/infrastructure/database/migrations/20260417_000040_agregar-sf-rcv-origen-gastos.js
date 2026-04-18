/**
 * Migración: agregar valor 'sf_rcv' al ENUM origen de la tabla gastos
 *
 * PostgreSQL no permite eliminar valores de un ENUM una vez creado,
 * por eso el down() solo emite una advertencia.
 */

export async function up(queryInterface) {
  // ADD VALUE IF NOT EXISTS es seguro si se ejecuta más de una vez
  await queryInterface.sequelize.query(
    `ALTER TYPE "enum_gastos_origen" ADD VALUE IF NOT EXISTS 'sf_rcv'`,
  );
}

export async function down(_queryInterface) {
  // PostgreSQL no permite eliminar valores de ENUM con ALTER TYPE.
  // Para revertir completamente habría que recrear el tipo y la columna.
  console.warn('[migración] rollback: el valor sf_rcv no puede eliminarse del ENUM automáticamente.');
}
