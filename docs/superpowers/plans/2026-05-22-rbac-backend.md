# Dynamic RBAC Implementation Plan (Backend)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a dynamic Role-Based Access Control (RBAC) system to replace the hardcoded ENUM roles, enabling granular permissions and multiple roles per user.

**Architecture:** Create Sequelize models for `Permiso`, `Rol`, `RolPermiso`, and `UsuarioRol`. Modify the `Usuario` model to include a super admin flag. Update the authentication flow to inject a flattened array of permissions into the JWT, and replace the legacy `requireRol` middleware with a new `requirePermission` middleware.

**Tech Stack:** Node.js, Express, Sequelize (PostgreSQL), JWT.

---

### Task 1: Create RBAC Database Models

**Files:**
- Create: `src/infrastructure/database/models/PermisoModel.js`
- Create: `src/infrastructure/database/models/RolModel.js`
- Create: `src/infrastructure/database/models/RolPermisoModel.js`
- Create: `src/infrastructure/database/models/UsuarioRolModel.js`
- Modify: `src/infrastructure/database/models/associations.js`

- [ ] **Step 1: Write the failing tests for models**
Create `tests/unit/RBACModels.test.js` to assert models can be initialized.
```javascript
import sequelize from '../../src/infrastructure/database/connection.js';
import PermisoModel from '../../src/infrastructure/database/models/PermisoModel.js';
import RolModel from '../../src/infrastructure/database/models/RolModel.js';

async function runTest() {
  if (!PermisoModel) throw new Error('PermisoModel not found');
  if (!RolModel) throw new Error('RolModel not found');
  console.log('Model check passed');
}
runTest().catch(console.error);
```

- [ ] **Step 2: Run test to verify it fails**
Run: `node tests/unit/RBACModels.test.js`
Expected: FAIL due to missing files.

- [ ] **Step 3: Create PermisoModel**
```javascript
import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const PermisoModel = sequelize.define('Permiso', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  codigo: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  modulo: { type: DataTypes.STRING(50), allowNull: false },
  descripcion: { type: DataTypes.STRING(255), allowNull: true }
}, {
  tableName: 'permisos',
  timestamps: false
});

export default PermisoModel;
```

- [ ] **Step 4: Create RolModel**
```javascript
import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const RolModel = sequelize.define('Rol', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  descripcion: { type: DataTypes.STRING(255), allowNull: true },
  esSistema: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'es_sistema' }
}, {
  tableName: 'roles',
  createdAt: 'creado_en',
  updatedAt: 'actualizado_en'
});

export default RolModel;
```

- [ ] **Step 5: Create RolPermisoModel and UsuarioRolModel**
`RolPermisoModel.js`:
```javascript
import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const RolPermisoModel = sequelize.define('RolPermiso', {
  rolId: { type: DataTypes.INTEGER, primaryKey: true, field: 'rol_id' },
  permisoId: { type: DataTypes.INTEGER, primaryKey: true, field: 'permiso_id' }
}, { tableName: 'rol_permisos', timestamps: false });

export default RolPermisoModel;
```

`UsuarioRolModel.js`:
```javascript
import { DataTypes } from 'sequelize';
import sequelize from '../connection.js';

const UsuarioRolModel = sequelize.define('UsuarioRol', {
  usuarioId: { type: DataTypes.INTEGER, primaryKey: true, field: 'usuario_id' },
  rolId: { type: DataTypes.INTEGER, primaryKey: true, field: 'rol_id' }
}, { tableName: 'usuario_roles', timestamps: false });

export default UsuarioRolModel;
```

- [ ] **Step 6: Update associations.js**
Append to `src/infrastructure/database/models/associations.js`:
```javascript
import PermisoModel from './PermisoModel.js';
import RolModel from './RolModel.js';
import RolPermisoModel from './RolPermisoModel.js';
import UsuarioRolModel from './UsuarioRolModel.js';
import UsuarioModel from './UsuarioModel.js';

RolModel.belongsToMany(PermisoModel, { through: RolPermisoModel, foreignKey: 'rol_id', otherKey: 'permiso_id', as: 'permisos' });
PermisoModel.belongsToMany(RolModel, { through: RolPermisoModel, foreignKey: 'permiso_id', otherKey: 'rol_id', as: 'roles' });

UsuarioModel.belongsToMany(RolModel, { through: UsuarioRolModel, foreignKey: 'usuario_id', otherKey: 'rol_id', as: 'rolesRbac' });
RolModel.belongsToMany(UsuarioModel, { through: UsuarioRolModel, foreignKey: 'rol_id', otherKey: 'usuario_id', as: 'usuarios' });
```

- [ ] **Step 7: Run test to verify it passes**
Run: `node tests/unit/RBACModels.test.js`
Expected: PASS

- [ ] **Step 8: Commit**
```bash
git add src/infrastructure/database/models/ tests/unit/RBACModels.test.js
git commit -m "feat: add RBAC models and associations"
```

### Task 2: Modify Usuario Model & Middleware

**Files:**
- Modify: `src/infrastructure/database/models/UsuarioModel.js`
- Modify: `src/interface/http/middleware/authMiddleware.js`

- [ ] **Step 1: Write the failing test**
Create `tests/unit/AuthMiddleware.test.js`:
```javascript
import { requirePermission } from '../../src/interface/http/middleware/authMiddleware.js';

const req = {};
let resStatus = 0;
let resRender = '';
let nextCalled = false;
const res = {
  locals: { usuario: { permisos: ['ventas:ver'], esSuperAdmin: false } },
  status: (code) => { resStatus = code; return res; },
  render: (view) => { resRender = view; },
  redirect: () => {}
};
const next = () => { nextCalled = true; };

try {
  requirePermission('ventas:ver')(req, res, next);
  if (!nextCalled) throw new Error('Should call next');
  console.log('Middleware test passed');
} catch (e) {
  console.error(e.message);
}
```

- [ ] **Step 2: Modify UsuarioModel**
Add `esSuperAdmin`:
```javascript
// Add before `activo` in src/infrastructure/database/models/UsuarioModel.js
  esSuperAdmin: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'es_super_admin' },
```
*(Leave `rol` ENUM intact for now to prevent breaking existing code before migration)*

- [ ] **Step 3: Add requirePermission middleware**
Add to `src/interface/http/middleware/authMiddleware.js`:
```javascript
export function requirePermission(permissionCode) {
  return (req, res, next) => {
    const usuario = res.locals.usuario;
    if (!usuario) return res.redirect('/login');
    if (usuario.esSuperAdmin) return next();
    if (usuario.permisos && usuario.permisos.includes(permissionCode)) {
      return next();
    }
    return res.status(403).render('403', {
      title: 'Acceso denegado',
      breadcrumb: [{ label: 'Error', href: '#' }],
      usuario: res.locals.usuario,
    });
  };
}
```

- [ ] **Step 4: Run test to verify it passes**
Run: `node tests/unit/AuthMiddleware.test.js`
Expected: PASS

- [ ] **Step 5: Commit**
```bash
git add src/infrastructure/database/models/UsuarioModel.js src/interface/http/middleware/authMiddleware.js tests/unit/AuthMiddleware.test.js
git commit -m "feat: add superAdmin flag and requirePermission middleware"
```

### Task 3: Update Auth Use Case (JWT Enrichment)

**Files:**
- Modify: `src/application/auth/Login.js`

- [ ] **Step 1: Write the failing test**
Create `tests/unit/LoginEnrichment.test.js` asserting the payload contains `permisos` and `esSuperAdmin`.

- [ ] **Step 2: Update Login.js to fetch permissions**
Update the repository interface mentally or inject the models directly in infrastructure if needed. To keep it hexagonal, we should ideally fetch roles via a repository, but since Auth often bridges domains:
Modify `src/application/auth/Login.js`:
```javascript
// Add imports if necessary, or ensure repository returns these fields.
// Assuming SequelizeUsuarioRepository is used.
```
*Wait, `Login.js` calls `usuarioRepository.buscarPorEmail`. We must update the repository.*

- [ ] **Step 3: Modify SequelizeUsuarioRepository to include roles**
Modify `src/infrastructure/repositories/SequelizeUsuarioRepository.js` `buscarPorEmail`:
```javascript
import RolModel from '../database/models/RolModel.js';
import PermisoModel from '../database/models/PermisoModel.js';

// Inside buscarPorEmail or similar method that fetches user for login:
    const model = await UsuarioModel.findOne({ 
      where: { email },
      include: [{
        model: RolModel,
        as: 'rolesRbac',
        include: [{ model: PermisoModel, as: 'permisos' }]
      }]
    });
    if (!model) return null;
    
    // Flatten permissions
    const permisosSet = new Set();
    if (model.rolesRbac) {
      model.rolesRbac.forEach(rol => {
        if (rol.permisos) {
          rol.permisos.forEach(p => permisosSet.add(p.codigo));
        }
      });
    }
    
    const entity = this.#toEntity(model);
    // Add raw properties for JWT (bypassing strict domain entity if necessary, or update User entity)
    entity.permisosRbac = Array.from(permisosSet);
    entity.esSuperAdmin = model.esSuperAdmin;
    return entity;
```

- [ ] **Step 4: Update Login.js payload**
Modify `src/application/auth/Login.js`:
```javascript
    const payload = {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol, // Keep legacy for a moment
      esSuperAdmin: usuario.esSuperAdmin || false,
      permisos: usuario.permisosRbac || [],
    };
```

- [ ] **Step 5: Update Domain Entity**
Modify `src/domain/auth/Usuario.js` to accept `esSuperAdmin` and `permisosRbac` in constructor.

- [ ] **Step 6: Commit**
```bash
git add src/application/auth/Login.js src/infrastructure/repositories/SequelizeUsuarioRepository.js src/domain/auth/Usuario.js
git commit -m "feat: enrich JWT payload with dynamic permissions"
```

### Task 4: Create Seed and Migration Script

**Files:**
- Create: `scripts/migrate_to_rbac.js`

- [ ] **Step 1: Write migration script**
Create `scripts/migrate_to_rbac.js` to create base permissions, legacy roles, and assign current users to their roles.
```javascript
import sequelize from '../src/infrastructure/database/connection.js';
import PermisoModel from '../src/infrastructure/database/models/PermisoModel.js';
import RolModel from '../src/infrastructure/database/models/RolModel.js';
import UsuarioModel from '../src/infrastructure/database/models/UsuarioModel.js';

const PERMISOS = [
  { modulo: 'ventas', codigo: 'ventas:ver', descripcion: 'Ver ventas' },
  { modulo: 'ventas', codigo: 'ventas:gestionar', descripcion: 'Gestionar ventas' },
  { modulo: 'ventas', codigo: 'ventas:emitir-dte', descripcion: 'Emitir DTE' },
  { modulo: 'ventas', codigo: 'ventas:pagar', descripcion: 'Pagar ventas' },
  { modulo: 'ventas', codigo: 'ventas:sincronizar', descripcion: 'Sincronizar ventas' },
  { modulo: 'ventas', codigo: 'ventas:imprimir', descripcion: 'Imprimir ventas' },
  { modulo: 'compras', codigo: 'compras:ver', descripcion: 'Ver compras' },
  { modulo: 'compras', codigo: 'compras:gestionar', descripcion: 'Gestionar compras' },
  { modulo: 'compras', codigo: 'compras:importar', descripcion: 'Importar compras' },
  { modulo: 'compras', codigo: 'compras:sincronizar', descripcion: 'Sincronizar compras' },
  { modulo: 'inventario', codigo: 'inventario:ver', descripcion: 'Ver inventario' },
  { modulo: 'inventario', codigo: 'inventario:gestionar', descripcion: 'Gestionar inventario' },
  { modulo: 'inventario', codigo: 'inventario:movimientos', descripcion: 'Registrar movimientos' },
  { modulo: 'inventario', codigo: 'inventario:emitir-guia', descripcion: 'Emitir Guías' },
  { modulo: 'rrhh', codigo: 'rrhh:empleados', descripcion: 'Gestionar empleados' },
  { modulo: 'rrhh', codigo: 'rrhh:asistencia', descripcion: 'Asistencia' },
  { modulo: 'rrhh', codigo: 'rrhh:liquidaciones', descripcion: 'Liquidaciones' },
  { modulo: 'rrhh', codigo: 'rrhh:pagar', descripcion: 'Pagar sueldos' },
  { modulo: 'rrhh', codigo: 'rrhh:configuracion', descripcion: 'Config RRHH' },
  { modulo: 'admin', codigo: 'admin:empresa', descripcion: 'Config empresa' },
  { modulo: 'admin', codigo: 'admin:configuracion', descripcion: 'Config global' },
  { modulo: 'admin', codigo: 'admin:plantillas', descripcion: 'Plantillas' },
  { modulo: 'admin', codigo: 'admin:usuarios', descripcion: 'Usuarios y roles' },
  { modulo: 'contabilidad', codigo: 'contabilidad:ver', descripcion: 'Ver conta' },
  { modulo: 'contabilidad', codigo: 'contabilidad:asientos', descripcion: 'Asientos conta' }
];

const ROLES_LEGACY = {
  administracion: ['ventas:ver', 'ventas:gestionar', 'ventas:emitir-dte', 'ventas:pagar', 'ventas:sincronizar', 'ventas:imprimir', 'compras:ver', 'compras:gestionar', 'compras:importar', 'compras:sincronizar', 'inventario:ver', 'inventario:gestionar', 'inventario:movimientos', 'inventario:emitir-guia', 'rrhh:empleados', 'rrhh:asistencia', 'rrhh:liquidaciones', 'rrhh:pagar', 'rrhh:configuracion', 'admin:empresa', 'admin:configuracion', 'admin:plantillas', 'admin:usuarios', 'contabilidad:ver', 'contabilidad:asientos'],
  contador: ['ventas:ver', 'ventas:pagar', 'ventas:sincronizar', 'ventas:emitir-dte', 'compras:ver', 'compras:sincronizar', 'rrhh:asistencia', 'rrhh:liquidaciones', 'rrhh:pagar', 'contabilidad:ver', 'contabilidad:asientos'],
  comercial: ['ventas:ver', 'ventas:gestionar', 'ventas:imprimir'],
  rrhh: ['rrhh:empleados', 'rrhh:asistencia', 'rrhh:liquidaciones'],
  bodega: ['inventario:ver', 'inventario:gestionar', 'inventario:movimientos', 'inventario:emitir-guia'],
  operaciones: []
};

async function migrate() {
  await sequelize.sync({ alter: true });

  for (const p of PERMISOS) {
    await PermisoModel.findOrCreate({ where: { codigo: p.codigo }, defaults: p });
  }

  for (const [rolNombre, codigosPermisos] of Object.entries(ROLES_LEGACY)) {
    const [rol] = await RolModel.findOrCreate({ where: { nombre: rolNombre }, defaults: { esSistema: true } });
    const permisos = await PermisoModel.findAll({ where: { codigo: codigosPermisos } });
    await rol.setPermisos(permisos);
  }

  const usuarios = await UsuarioModel.findAll();
  for (const u of usuarios) {
    if (u.rol) {
      const rol = await RolModel.findOne({ where: { nombre: u.rol } });
      if (rol) await u.setRolesRbac([rol]);
    }
  }

  console.log('✅ Migración a RBAC completada.');
  process.exit(0);
}
migrate().catch(console.error);
```

- [ ] **Step 2: Commit**
```bash
git add scripts/migrate_to_rbac.js
git commit -m "chore: add RBAC migration script"
```

*(Note: Dropping the legacy `rol` column and swapping router middlewares will be done in a subsequent plan after successful migration execution, to maintain safe isolation).*
