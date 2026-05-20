/**
 * Migración: agregar gratificacion y afc
 * Fecha: 2026-05-19
 * Módulo: RRHH
 */

export const up = async (queryInterface, Sequelize) => {
  await queryInterface.addColumn('liquidaciones', 'monto_gratificacion', {
    type: Sequelize.INTEGER,
    allowNull: false,
    defaultValue: 0,
    after: 'otros_haberes',
  });
  await queryInterface.addColumn('liquidaciones', 'monto_afc_empleado', {
    type: Sequelize.INTEGER,
    allowNull: false,
    defaultValue: 0,
    after: 'monto_impuesto',
  });
  await queryInterface.addColumn('liquidaciones', 'monto_afc_empleador', {
    type: Sequelize.INTEGER,
    allowNull: false,
    defaultValue: 0,
    after: 'monto_afc_empleado',
  });
};

export const down = async (queryInterface, Sequelize) => {
  await queryInterface.removeColumn('liquidaciones', 'monto_gratificacion');
  await queryInterface.removeColumn('liquidaciones', 'monto_afc_empleado');
  await queryInterface.removeColumn('liquidaciones', 'monto_afc_empleador');
};
