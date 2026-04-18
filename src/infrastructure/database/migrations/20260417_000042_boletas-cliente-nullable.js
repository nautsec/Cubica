/**
 * Migración: hacer clienteId nullable en facturas (soporte boletas "Consumidor Final")
 * Fecha: 2026-04-17
 * Módulo: Facturación / Boletas Electrónicas
 *
 * Las boletas electrónicas (tipo 39, SII Chile) no requieren RUT ni registro
 * de cliente cuando el receptor es el "Consumidor Final".
 * Se permite clienteId = NULL para este caso.
 */

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.changeColumn('facturas', 'cliente_id', {
    type: 'INTEGER',
    allowNull: true,
  });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  // Restaurar NOT NULL (requiere que no haya NULLs en la tabla)
  await queryInterface.sequelize.query(
    "UPDATE facturas SET cliente_id = 0 WHERE cliente_id IS NULL",
  );
  await queryInterface.changeColumn('facturas', 'cliente_id', {
    type: 'INTEGER',
    allowNull: false,
  });
};
