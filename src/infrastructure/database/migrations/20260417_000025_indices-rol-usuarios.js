/**
 * Migración: agregar constraint de rol a usuarios (TAREA 3)
 * Fecha: 2026-04-17
 * Módulo: Administración / Auth
 *
 * NOTA: El ENUM de roles ya fue creado en la migración 000016.
 * Esta migración añade un índice de rendimiento sobre la columna rol
 * para las consultas de autorización que filtran por rol frecuentemente.
 */

/** @param {import('sequelize').QueryInterface} queryInterface */
export const up = async (queryInterface) => {
  await queryInterface.addIndex('usuarios', ['rol'], {
    name: 'idx_usuarios_rol',
  });

  await queryInterface.addIndex('usuarios', ['rol', 'activo'], {
    name: 'idx_usuarios_rol_activo',
  });
};

/** @param {import('sequelize').QueryInterface} queryInterface */
export const down = async (queryInterface) => {
  await queryInterface.removeIndex('usuarios', 'idx_usuarios_rol');
  await queryInterface.removeIndex('usuarios', 'idx_usuarios_rol_activo');
};
