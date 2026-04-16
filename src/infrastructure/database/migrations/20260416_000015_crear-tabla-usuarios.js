import { DataTypes } from 'sequelize';

export async function up(queryInterface) {
  await queryInterface.createTable('usuarios', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    nombre: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    rol: {
      type: DataTypes.ENUM('admin', 'contador', 'operador'),
      allowNull: false,
      defaultValue: 'operador',
    },
    activo: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    ultimo_acceso: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    creado_en: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    actualizado_en: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  });

  await queryInterface.addIndex('usuarios', ['email'], { name: 'usuarios_email_unique', unique: true });
  await queryInterface.addIndex('usuarios', ['activo'], { name: 'usuarios_activo_idx' });
}

export async function down(queryInterface) {
  await queryInterface.dropTable('usuarios');
}
