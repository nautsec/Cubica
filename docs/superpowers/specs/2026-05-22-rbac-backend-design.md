# Dynamic RBAC Implementation Plan (Backend)

## 1. Objective
Replace the current hardcoded ENUM role system (`administracion`, `contador`, etc.) in the `Usuario` model with a fully dynamic Role-Based Access Control (RBAC) architecture. This allows creating custom roles, assigning granular permissions per action, and assigning multiple roles to a single user.

## 2. Database Schema (Sequelize Models)

### New Models
*   **`Permiso`**:
    *   `id` (Integer, PK)
    *   `codigo` (String, unique) - e.g., `ventas:emitir-dte`.
    *   `modulo` (String) - e.g., `Ventas`, `Inventario`.
    *   `descripcion` (String).
*   **`Rol`**:
    *   `id` (Integer, PK)
    *   `nombre` (String, unique) - e.g., `Jefe de Bodega`.
    *   `descripcion` (String).
    *   `esSistema` (Boolean) - Protected roles that shouldn't be deleted.
*   **`RolPermiso`** (Junction Table):
    *   `rol_id` (FK)
    *   `permiso_id` (FK)
*   **`UsuarioRol`** (Junction Table):
    *   `usuario_id` (FK)
    *   `rol_id` (FK)

### Modifications to `Usuario`
*   **Add**: `es_super_admin` (Boolean, default `false`).
*   **Remove**: `rol` (ENUM). *This must be done via a migration script AFTER data has been safely migrated to the new `UsuarioRol` table.*

## 3. Authorization Logic

### Authentication (Login)
1. When generating the JWT, the system will query all permissions linked to the user's assigned roles.
2. The JWT payload will be enriched to include:
    *   `esSuperAdmin` (Boolean).
    *   `permisos` (Array of Strings) - e.g., `['ventas:ver', 'inventario:ajustar']`.

### Middleware (`requirePermission`)
A new middleware will replace `requireRol`.
```javascript
export function requirePermission(permissionCode) {
  return (req, res, next) => {
    const user = res.locals.usuario;
    if (!user) return res.redirect('/login');
    if (user.esSuperAdmin) return next();
    if (user.permisos?.includes(permissionCode)) return next();
    return res.status(403).render('403', { title: 'Acceso denegado' });
  };
}
```

## 4. Initial Permissions Seed (Map)

The system will be seeded with the following base permissions:
*   **ventas**: `:ver`, `:gestionar`, `:pagar`, `:emitir-dte`, `:sincronizar`, `:imprimir`
*   **compras**: `:ver`, `:gestionar`, `:importar`, `:sincronizar`
*   **inventario**: `:ver`, `:gestionar`, `:movimientos`, `:emitir-guia`
*   **rrhh**: `:empleados`, `:asistencia`, `:liquidaciones`, `:pagar`, `:configuracion`
*   **contabilidad**: `:ver`, `:asientos`
*   **admin**: `:empresa`, `:configuracion`, `:plantillas`, `:usuarios`

## 5. Migration Strategy
1. Create new models and associations.
2. Run a seed script to create the base Permissions.
3. Run a seed script to create the legacy Roles (e.g., `Rol.nombre = 'administracion'`) and attach their corresponding permissions.
4. Run a migration script to read `Usuario.rol` (legacy ENUM) and insert a record into `UsuarioRol`.
5. Drop the `rol` ENUM column from the `Usuario` model.
6. Replace all instances of `requireRol` in router files with `requirePermission` mapped to the new codes.