/**
 * Configura las asociaciones Sequelize entre modelos del sistema.
 * Debe importarse antes de realizar cualquier JOIN entre estos modelos.
 */
import AsientoContableModel from './AsientoContableModel.js';
import LineaAsientoModel from './LineaAsientoModel.js';
import CuentaContableModel from './CuentaContableModel.js';
import ProyectoModel from './ProyectoModel.js';
import TareaModel from './TareaModel.js';
import GastoModel from './GastoModel.js';
import ProveedorModel from './ProveedorModel.js';
import OrdenCompraModel from './OrdenCompraModel.js';
import LineaOrdenCompraModel from './LineaOrdenCompraModel.js';
import EmpleadoModel from './EmpleadoModel.js';
import AsistenciaModel from './AsistenciaModel.js';
import LiquidacionModel from './LiquidacionModel.js';

import AfpModel from './AfpModel.js';
import IsapreModel from './IsapreModel.js';
import HistorialLaboralModel from './HistorialLaboralModel.js';
import DocumentoGeneradoModel from './DocumentoGeneradoModel.js';

AsientoContableModel.hasMany(LineaAsientoModel, {
  foreignKey: 'asientoId',
  as: 'lineas',
  onDelete: 'CASCADE',
});

LineaAsientoModel.belongsTo(AsientoContableModel, {
  foreignKey: 'asientoId',
  as: 'asiento',
});

LineaAsientoModel.belongsTo(CuentaContableModel, {
  foreignKey: 'cuentaId',
  as: 'cuenta',
});

CuentaContableModel.hasMany(LineaAsientoModel, {
  foreignKey: 'cuentaId',
  as: 'lineas',
});

// ── Proyectos ────────────────────────────────────────────────────────────────
ProyectoModel.hasMany(TareaModel, {
  foreignKey: 'proyectoId',
  as: 'tareas',
  onDelete: 'CASCADE',
});

TareaModel.belongsTo(ProyectoModel, {
  foreignKey: 'proyectoId',
  as: 'proyecto',
});

// ── Proyecto → CuentaContable ────────────────────────────────────────────────
ProyectoModel.belongsTo(CuentaContableModel, {
  foreignKey: 'cuentaContableId',
  as: 'cuentaContable',
});

// ── Gasto → CuentaContable ──────────────────────────────────────────────────
GastoModel.belongsTo(CuentaContableModel, {
  foreignKey: 'cuentaContableId',
  as: 'cuentaContable',
});

// ── Gasto → Proveedor ───────────────────────────────────────────────────────
GastoModel.belongsTo(ProveedorModel, {
  foreignKey: 'proveedorId',
  as: 'proveedor',
});

ProveedorModel.hasMany(GastoModel, {
  foreignKey: 'proveedorId',
  as: 'gastos',
});

// ── Proveedor → OrdenCompra ─────────────────────────────────────────────────
ProveedorModel.hasMany(OrdenCompraModel, {
  foreignKey: 'proveedorId',
  as: 'ordenesCompra',
  onDelete: 'RESTRICT',
});

OrdenCompraModel.belongsTo(ProveedorModel, {
  foreignKey: 'proveedorId',
  as: 'proveedor',
});

// ── OrdenCompra → LineaOrdenCompra ──────────────────────────────────────────
OrdenCompraModel.hasMany(LineaOrdenCompraModel, {
  foreignKey: 'ordenCompraId',
  as: 'lineas',
  onDelete: 'CASCADE',
});

LineaOrdenCompraModel.belongsTo(OrdenCompraModel, {
  foreignKey: 'ordenCompraId',
  as: 'orden',
});

// ── Empleado → Asistencia ───────────────────────────────────────────────────
EmpleadoModel.hasMany(AsistenciaModel, {
  foreignKey: 'empleadoId',
  as: 'asistencias',
  onDelete: 'CASCADE',
});

AsistenciaModel.belongsTo(EmpleadoModel, {
  foreignKey: 'empleadoId',
  as: 'empleado',
});

// ── Empleado → HistorialLaboral ─────────────────────────────────────────────
EmpleadoModel.hasMany(HistorialLaboralModel, {
  foreignKey: 'empleadoId',
  as: 'historialLaboral',
  onDelete: 'CASCADE',
});

HistorialLaboralModel.belongsTo(EmpleadoModel, {
  foreignKey: 'empleadoId',
  as: 'empleado',
});

// ── Empleado → Liquidacion ──────────────────────────────────────────────────
EmpleadoModel.hasMany(LiquidacionModel, {
  foreignKey: 'empleadoId',
  as: 'liquidaciones',
  onDelete: 'RESTRICT',
});

LiquidacionModel.belongsTo(EmpleadoModel, {
  foreignKey: 'empleadoId',
  as: 'empleado',
});

// ── Liquidacion → DocumentoGenerado ─────────────────────────────────────────
LiquidacionModel.belongsTo(DocumentoGeneradoModel, {
  foreignKey: 'documento_id',
  as: 'documento',
});

// ── Empleado → AFP (Previsión) ─────────────────────────────────────────────
EmpleadoModel.belongsTo(AfpModel, {
  foreignKey: 'afp_id',
  as: 'afpRelacion',
});

AfpModel.hasMany(EmpleadoModel, {
  foreignKey: 'afp_id',
  as: 'empleados',
});

// ── Empleado → Isapre (Previsión Salud) ─────────────────────────────────────
EmpleadoModel.belongsTo(IsapreModel, {
  foreignKey: 'isapre_id',
  as: 'isapreRelacion',
});

IsapreModel.hasMany(EmpleadoModel, {
  foreignKey: 'isapre_id',
  as: 'empleados',
});


