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
import FacturaModel from './FacturaModel.js';
import ClienteModel from './ClienteModel.js';
import CotizacionModel from './CotizacionModel.js';
import LineaCotizacionModel from './LineaCotizacionModel.js';
import OportunidadModel from './OportunidadModel.js';
import AfpModel from './AfpModel.js';
import IsapreModel from './IsapreModel.js';
import HistorialLaboralModel from './HistorialLaboralModel.js';
import DocumentoGeneradoModel from './DocumentoGeneradoModel.js';

// ── Contabilidad ─────────────────────────────────────────────────────────────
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

// ── Facturación & Clientes ───────────────────────────────────────────────────
ClienteModel.hasMany(FacturaModel, {
  foreignKey: 'cliente_id',
  as: 'facturas',
});

FacturaModel.belongsTo(ClienteModel, {
  foreignKey: 'cliente_id',
  as: 'cliente',
  constraints: false, // Permitir NULL para boletas "Consumidor Final"
});

ClienteModel.hasMany(OportunidadModel, {
  foreignKey: 'clienteId',
  as: 'oportunidades',
});

OportunidadModel.belongsTo(ClienteModel, {
  foreignKey: 'clienteId',
  as: 'cliente',
});

ClienteModel.hasMany(CotizacionModel, {
  foreignKey: 'clienteId',
  as: 'cotizaciones',
});

CotizacionModel.belongsTo(ClienteModel, {
  foreignKey: 'clienteId',
  as: 'cliente',
});

CotizacionModel.hasMany(LineaCotizacionModel, {
  foreignKey: 'cotizacionId',
  as: 'lineas',
  onDelete: 'CASCADE',
});

LineaCotizacionModel.belongsTo(CotizacionModel, {
  foreignKey: 'cotizacionId',
  as: 'cotizacion',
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

ProyectoModel.belongsTo(CuentaContableModel, {
  foreignKey: 'cuentaContableId',
  as: 'cuentaContable',
  constraints: false, // FK lógica inter-módulo
});

// ── Gastos ───────────────────────────────────────────────────────────────────
GastoModel.belongsTo(CuentaContableModel, {
  foreignKey: 'cuentaContableId',
  as: 'cuentaContable',
});

GastoModel.belongsTo(ProveedorModel, {
  foreignKey: 'proveedorId',
  as: 'proveedor',
  // Se deja en true si la migración tiene physical FK (migración 000033 la tiene)
  constraints: true, 
});

ProveedorModel.hasMany(GastoModel, {
  foreignKey: 'proveedorId',
  as: 'gastos',
});

ProveedorModel.hasMany(OrdenCompraModel, {
  foreignKey: 'proveedorId',
  as: 'ordenesCompra',
  onDelete: 'RESTRICT',
});

OrdenCompraModel.belongsTo(ProveedorModel, {
  foreignKey: 'proveedorId',
  as: 'proveedor',
});

OrdenCompraModel.hasMany(LineaOrdenCompraModel, {
  foreignKey: 'ordenCompraId',
  as: 'lineas',
  onDelete: 'CASCADE',
});

LineaOrdenCompraModel.belongsTo(OrdenCompraModel, {
  foreignKey: 'ordenCompraId',
  as: 'orden',
});

// ── Recursos Humanos ─────────────────────────────────────────────────────────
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
  constraints: true,
});

AfpModel.hasMany(EmpleadoModel, {
  foreignKey: 'afp_id',
  as: 'empleados',
});

// ── Empleado → Isapre (Previsión Salud) ─────────────────────────────────────
EmpleadoModel.belongsTo(IsapreModel, {
  foreignKey: 'isapre_id',
  as: 'isapreRelacion',
  constraints: true,
});

IsapreModel.hasMany(EmpleadoModel, {
  foreignKey: 'isapre_id',
  as: 'empleados',
});

// ── Trazabilidad Contable (v2.0) ───────────────────────────────────────────
// Relaciones lógicas para permitir Auditoría
AsientoContableModel.belongsTo(FacturaModel, {
  foreignKey: 'factura_id',
  as: 'factura',
  constraints: false,
});

AsientoContableModel.belongsTo(GastoModel, {
  foreignKey: 'gasto_id',
  as: 'gasto',
  constraints: false,
});

// ── Documentos ───────────────────────────────────────────────────────────────
DocumentoGeneradoModel.belongsTo(UsuarioModel, {
  foreignKey: 'generado_por',
  as: 'usuario',
  constraints: false,
});

// ── Integraciones ────────────────────────────────────────────────────────────
import IntegracionModel from './IntegracionModel.js';
IntegracionModel.belongsTo(UsuarioModel, {
  foreignKey: 'creado_por',
  as: 'creador',
  constraints: false,
});

// ── Role-Based Access Control (RBAC) ────────────────────────────────────────
import PermisoModel from './PermisoModel.js';
import RolModel from './RolModel.js';
import RolPermisoModel from './RolPermisoModel.js';
import UsuarioRolModel from './UsuarioRolModel.js';
import UsuarioModel from './UsuarioModel.js';

RolModel.belongsToMany(PermisoModel, { 
  through: RolPermisoModel, 
  foreignKey: 'rol_id', 
  otherKey: 'permiso_id', 
  as: 'permisos' 
});

PermisoModel.belongsToMany(RolModel, { 
  through: RolPermisoModel, 
  foreignKey: 'permiso_id', 
  otherKey: 'rol_id', 
  as: 'roles' 
});

UsuarioModel.belongsToMany(RolModel, { 
  through: UsuarioRolModel, 
  foreignKey: 'usuario_id', 
  otherKey: 'rol_id', 
  as: 'rolesRbac' 
});

RolModel.belongsToMany(UsuarioModel, { 
  through: UsuarioRolModel, 
  foreignKey: 'rol_id', 
  otherKey: 'usuario_id', 
  as: 'usuarios' 
});
