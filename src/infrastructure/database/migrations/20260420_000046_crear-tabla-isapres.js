import { DataTypes } from 'sequelize';

/**
 * Migración 000046 — Crear tabla Isapres
 * Almacena las Instituciones de Salud Previsional vigentes en Chile.
 */
export async function up(queryInterface) {
  await queryInterface.createTable('isapres', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
    codigo: { type: DataTypes.STRING(15), allowNull: false, unique: true }, // ej: 'NUEVAMASVIDA' (12 chars)
    nombre: { type: DataTypes.STRING(100), allowNull: false, unique: true }, // ej: 'Isapre Banmédica'
    estado: {
      type: DataTypes.ENUM('activa', 'inactiva'),
      allowNull: false,
      defaultValue: 'activa',
    },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await queryInterface.addIndex('isapres', ['codigo'], { unique: true, name: 'isapres_codigo_unique' });
  await queryInterface.addIndex('isapres', ['estado'], { name: 'isapres_estado_idx' });

  // Insertar Isapres vigentes en Chile (2026)
  await queryInterface.bulkInsert('isapres', [
    { codigo: 'BANMEDICA', nombre: 'Isapre Banmédica', estado: 'activa', created_at: new Date(), updated_at: new Date() },
    { codigo: 'COLMENA', nombre: 'Isapre Colmena Golden Cross', estado: 'activa', created_at: new Date(), updated_at: new Date() },
    { codigo: 'CONSALUD', nombre: 'Isapre Consalud', estado: 'activa', created_at: new Date(), updated_at: new Date() },
    { codigo: 'CRUZBLANCA', nombre: 'Isapre Cruz Blanca', estado: 'activa', created_at: new Date(), updated_at: new Date() },
    { codigo: 'VIDATRES', nombre: 'Isapre Vida Tres', estado: 'activa', created_at: new Date(), updated_at: new Date() },
    { codigo: 'NUEVAMASVIDA', nombre: 'Isapre Nueva Masvida', estado: 'activa', created_at: new Date(), updated_at: new Date() },
  ]);
}

export async function down(queryInterface) {
  await queryInterface.dropTable('isapres');
}
