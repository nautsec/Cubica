/**
 * Migración: Corrección de tipos monetarios en proyectos (Auditoría Integral v2.7.1)
 * Fecha: 2026-09-09
 * 
 * Cambios:
 * 1. Conversión de DECIMAL(14,2) a BIGINT en proyectos (presupuesto y costo_real)
 *    para cumplimiento estricto del estándar SII Chile (CLP sin decimales).
 */

export const up = async (queryInterface, Sequelize) => {
  await queryInterface.changeColumn('proyectos', 'presupuesto', {
    type: Sequelize.BIGINT,
    allowNull: false,
    defaultValue: 0,
  });

  await queryInterface.changeColumn('proyectos', 'costo_real', {
    type: Sequelize.BIGINT,
    allowNull: false,
    defaultValue: 0,
  });
};

export const down = async (queryInterface, Sequelize) => {
  await queryInterface.changeColumn('proyectos', 'presupuesto', {
    type: Sequelize.DECIMAL(14, 2),
    allowNull: false,
    defaultValue: 0,
  });

  await queryInterface.changeColumn('proyectos', 'costo_real', {
    type: Sequelize.DECIMAL(14, 2),
    allowNull: false,
    defaultValue: 0,
  });
};
