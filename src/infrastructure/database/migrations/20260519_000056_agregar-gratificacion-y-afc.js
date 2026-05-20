'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('liquidaciones', 'monto_gratificacion', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
      after: 'otros_haberes'
    });
    await queryInterface.addColumn('liquidaciones', 'monto_afc_empleado', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
      after: 'monto_impuesto'
    });
    await queryInterface.addColumn('liquidaciones', 'monto_afc_empleador', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
      after: 'monto_afc_empleado'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('liquidaciones', 'monto_gratificacion');
    await queryInterface.removeColumn('liquidaciones', 'monto_afc_empleado');
    await queryInterface.removeColumn('liquidaciones', 'monto_afc_empleador');
  }
};
