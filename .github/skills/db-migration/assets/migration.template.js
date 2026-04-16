/**
 * Plantilla de migración Sequelize — Cúbica ERP
 * -----------------------------------------------
 * Nombre del archivo: YYYYMMDD_HHMMSS_descripcion-en-kebab-case.js
 * Ubicación:          src/infrastructure/database/migrations/
 *
 * Convenciones:
 *  - ESM nativo: usar import/export (nunca require/module.exports)
 *  - Implementar SIEMPRE la función `down` con la operación inversa
 *  - Usar queryInterface (no el modelo) para máximo control y portabilidad
 */
import { DataTypes } from 'sequelize';

/**
 * Aplica el cambio de schema.
 * @param {import('sequelize').QueryInterface} queryInterface
 * @param {import('sequelize').Sequelize} _Sequelize
 */
export const up = async (queryInterface, _Sequelize) => {
  // Ejemplo: crear tabla nueva
  await queryInterface.createTable('nombre_tabla', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    // --- Agrega tus columnas aquí ---
    // ejemplo_texto: {
    //   type: DataTypes.STRING(100),
    //   allowNull: false,
    // },
    // ejemplo_enum: {
    //   type: DataTypes.ENUM('valor1', 'valor2'),
    //   allowNull: false,
    //   defaultValue: 'valor1',
    // },
    // ejemplo_fk: {
    //   type: DataTypes.INTEGER,
    //   allowNull: false,
    //   references: { model: 'tabla_referenciada', key: 'id' },
    //   onDelete: 'RESTRICT',
    // },

    // Timestamps estándar (underscored: true en el modelo)
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  });

  // Opcional: agregar índices después de crear la tabla
  // await queryInterface.addIndex('nombre_tabla', ['columna'], {
  //   unique: true,
  //   name: 'idx_nombre_tabla_columna',
  // });
};

/**
 * Revierte el cambio de schema (operación inversa de `up`).
 * @param {import('sequelize').QueryInterface} queryInterface
 * @param {import('sequelize').Sequelize} _Sequelize
 */
export const down = async (queryInterface, _Sequelize) => {
  // Ejemplo: eliminar tabla creada en `up`
  await queryInterface.dropTable('nombre_tabla');

  // Si se crearon ENUMs sueltos en PostgreSQL, también eliminarlos:
  // await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_nombre_tabla_columna";');
};
