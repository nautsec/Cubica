/**
 * Migración: soporte para plantillas ODT en plantillas_documentos
 *
 * Cambios:
 *   1. Hacer contenido_ejs nullable (para plantillas ODT que no usan EJS)
 *   2. Agregar columna ruta_odt VARCHAR(500) NULL (ruta al archivo ODT en disco)
 *
 * Rollback:
 *   1. Eliminar ruta_odt
 *   2. Restaurar NOT NULL en contenido_ejs (requiere que no haya registros con NULL)
 */
import { DataTypes } from 'sequelize';

export const up = async (queryInterface) => {
  // 1. Permitir NULL en contenido_ejs (plantillas ODT no tienen contenido EJS)
  await queryInterface.changeColumn('plantillas_documentos', 'contenido_ejs', {
    type: DataTypes.TEXT,
    allowNull: true,
    defaultValue: null,
  });

  // 2. Agregar columna para ruta del archivo ODT en disco
  await queryInterface.addColumn('plantillas_documentos', 'ruta_odt', {
    type: DataTypes.STRING(500),
    allowNull: true,
    defaultValue: null,
  });
};

export const down = async (queryInterface) => {
  // 1. Eliminar columna ruta_odt
  await queryInterface.removeColumn('plantillas_documentos', 'ruta_odt');

  // 2. Restaurar NOT NULL en contenido_ejs
  // Nota: si existen registros con contenido_ejs NULL el rollback fallará.
  // Limpiarlos primero: UPDATE plantillas_documentos SET contenido_ejs = '' WHERE contenido_ejs IS NULL;
  await queryInterface.changeColumn('plantillas_documentos', 'contenido_ejs', {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: '',
  });
};
