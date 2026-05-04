import sequelize from '../connection.js';

export async function up() {
  await sequelize.query(`ALTER TYPE "enum_usuarios_rol" ADD VALUE IF NOT EXISTS 'rrhh'`);
}

export async function down() {
  await sequelize.query(`ALTER TABLE usuarios ALTER COLUMN rol DROP DEFAULT`);
  await sequelize.query(`UPDATE usuarios SET rol = 'operaciones' WHERE rol = 'rrhh'`);
  await sequelize.query(`ALTER TABLE usuarios ALTER COLUMN rol TYPE VARCHAR(30)`);
  await sequelize.query(`DROP TYPE "enum_usuarios_rol"`);
  await sequelize.query(`
    CREATE TYPE "enum_usuarios_rol" AS ENUM (
      'administracion',
      'contador',
      'comercial',
      'bodega',
      'operaciones'
    )
  `);
  await sequelize.query(`
    ALTER TABLE usuarios
      ALTER COLUMN rol TYPE "enum_usuarios_rol" USING rol::"enum_usuarios_rol"
  `);
  await sequelize.query(`ALTER TABLE usuarios ALTER COLUMN rol SET DEFAULT 'operaciones'`);
}
