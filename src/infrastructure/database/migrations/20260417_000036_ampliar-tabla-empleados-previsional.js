import { DataTypes } from 'sequelize';

/**
 * Migración 000036 — Ampliar tabla empleados con campos previsionales y personales
 * Agrega: datos previsionales (AFP, tasaAfp, previsionSalud, tasaSalud),
 *         datos de pago (banco, tipoCuenta, numeroCuenta),
 *         datos personales (fechaNacimiento, genero, direccion, comunaResidencia),
 *         contacto de emergencia.
 */
export async function up(queryInterface) {
  const cols = [
    ['fecha_nacimiento', { type: DataTypes.DATEONLY, allowNull: true }],
    ['genero', { type: DataTypes.STRING(20), allowNull: true }],
    ['direccion', { type: DataTypes.STRING(250), allowNull: true }],
    ['comuna_residencia', { type: DataTypes.STRING(100), allowNull: true }],
    ['afp', { type: DataTypes.STRING(80), allowNull: true }],
    ['tasa_afp', { type: DataTypes.DECIMAL(5, 4), allowNull: false, defaultValue: 0.1000 }],
    ['prevision_salud', { type: DataTypes.STRING(80), allowNull: true, defaultValue: 'Fonasa' }],
    ['tasa_salud', { type: DataTypes.DECIMAL(5, 4), allowNull: false, defaultValue: 0.0700 }],
    ['banco', { type: DataTypes.STRING(80), allowNull: true }],
    ['tipo_cuenta', { type: DataTypes.STRING(30), allowNull: true }],
    ['numero_cuenta', { type: DataTypes.STRING(30), allowNull: true }],
    ['nombre_contacto_emergencia', { type: DataTypes.STRING(200), allowNull: true }],
    ['telefono_contacto_emergencia', { type: DataTypes.STRING(30), allowNull: true }],
  ];

  for (const [col, def] of cols) {
    await queryInterface.addColumn('empleados', col, def);
  }
}

export async function down(queryInterface) {
  const cols = [
    'fecha_nacimiento', 'genero', 'direccion', 'comuna_residencia',
    'afp', 'tasa_afp', 'prevision_salud', 'tasa_salud',
    'banco', 'tipo_cuenta', 'numero_cuenta',
    'nombre_contacto_emergencia', 'telefono_contacto_emergencia',
  ];
  for (const col of cols) {
    await queryInterface.removeColumn('empleados', col);
  }
}
