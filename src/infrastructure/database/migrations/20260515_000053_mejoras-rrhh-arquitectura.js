import { DataTypes } from 'sequelize';

/** @type {import('sequelize-cli').Migration} */
export default {
  up: async (queryInterface, Sequelize) => {
    // 1. Crear tabla feriados
    await queryInterface.createTable('feriados', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      fecha: { type: DataTypes.DATEONLY, allowNull: false, unique: true },
      descripcion: { type: DataTypes.STRING(200), allowNull: false },
      tipo: {
        type: DataTypes.ENUM('irrenunciable', 'civil', 'religioso', 'especifico'),
        allowNull: false,
        defaultValue: 'civil',
      },
      es_irrenunciable: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });

    // 2. Crear tabla historial_laboral
    await queryInterface.createTable('historial_laboral', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      empleado_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'empleados', key: 'id' },
        onDelete: 'CASCADE',
      },
      campo_modificado: { type: DataTypes.STRING(50), allowNull: false },
      valor_antiguo: { type: DataTypes.TEXT, allowNull: true },
      valor_nuevo: { type: DataTypes.TEXT, allowNull: true },
      fecha_cambio: { type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      motivo: { type: DataTypes.STRING(250), allowNull: true },
      modificado_por: { type: DataTypes.INTEGER, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false },
      updated_at: { type: DataTypes.DATE, allowNull: false },
    });

    // 3. Agregar documento_id a liquidaciones
    await queryInterface.addColumn('liquidaciones', 'documento_id', {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'documentos_generados', key: 'id' },
      onDelete: 'SET NULL',
    });

    // 4. Limpiar campos deprecados en empleados (afp, prevision_salud)
    // Primero verificamos si existen (para evitar errores en re-ejecuciones)
    const tableInfo = await queryInterface.describeTable('empleados');
    if (tableInfo.afp) {
      await queryInterface.removeColumn('empleados', 'afp');
    }
    if (tableInfo.prevision_salud) {
      await queryInterface.removeColumn('empleados', 'prevision_salud');
    }
  },

  down: async (queryInterface, _Sequelize) => {
    await queryInterface.removeColumn('liquidaciones', 'documento_id');
    await queryInterface.dropTable('historial_laboral');
    await queryInterface.dropTable('feriados');
    // Nota: no revertimos la eliminación de columnas deprecadas para evitar pérdida de datos si se vuelve atrás
  },
};
