# UI Standardization and Bug Fixes Design Spec

**Goal:** Standardize list views, fix critical accounting bugs, and improve navigation consistency across the application.

## 1. UI Standardization (Providers, PO, Fixed Assets)

### Problem
The "Proveedores", "Órdenes de Compra", and "Activos Fijos" views use inconsistent search patterns and CSS structures compared to the "Gastos" module standard.

### Solution
- Refactor all three views to use the `.table-card` and `.table-card__toolbar` pattern.
- Implement client-side real-time filtering using the `data-search` attribute on table rows.
- Standardize the "Búsqueda" input to use `.input--search` and the `.input--sm` class where appropriate.

### Affected Files
- `src/interface/views/gastos/proveedores/lista.ejs`
- `src/interface/views/gastos/ordenes-compra/lista.ejs`
- `src/interface/views/contabilidad/activos-fijos.ejs`
- `public/js/gastos/lista.js` (Reference for logic)
- Create `public/js/gastos/proveedores.js`
- Create `public/js/gastos/ordenes-compra.js`
- Update `public/js/contabilidad/activos-fijos.js`

## 2. Fiscal Year Closing Bug

### Problem
The error `c.naturaleza is not a function` occurs in `CerrarEjercicioFiscal.js` because the `naturaleza` property shadows the `naturaleza()` method in the `CuentaContable` entity.

### Solution
- Rename the internal property `this.naturaleza` to `this._naturaleza` in `src/domain/contabilidad/CuentaContable.js`.
- Update the `naturaleza()` method to return `this._naturaleza`.
- Update the repository mapper to use the correct property names.

### Affected Files
- `src/domain/contabilidad/CuentaContable.js`
- `src/infrastructure/repositories/SequelizeCuentaRepository.js`

## 3. Sidebar State & Navigation

### Problem
Navigation accordions collapse when visiting "User Management" and "Roles and Permissions" because these routes are not registered in the `resolveActiveNavigation` helper.

### Solution
- Update `resolveActiveNavigation` in `src/interface/http/app.js` to include:
    - `/admin/usuarios` -> `activeSection: 'usuarios'`
    - `/admin/roles` -> `activeSection: 'admin-roles'`
- Ensure the sidebar template uses these sections correctly.

### Affected Files
- `src/interface/http/app.js`

## 4. Sidebar User Name

### Problem
The sidebar displays "Usuario" instead of the actual name because the `nombre` property is missing from the JWT payload.

### Solution
- Update the `Login` use case to include the `nombre` property in the JWT payload.
- Ensure `res.locals.usuario` (populated from the token) is used in the sidebar template.

### Affected Files
- `src/application/auth/Login.js`
- `src/interface/views/partials/sidebar.ejs`

## 5. Verification Plan
- **Manual Verification:** 
    - Verify real-time search in Providers, PO, and Fixed Assets.
    - Verify sidebar remains open when navigating to Admin -> Usuarios/Roles.
    - Verify user name is correctly displayed in the sidebar footer after re-login.
    - Verify Fiscal Year Closing runs without the `c.naturaleza` error.
- **Automated Tests:**
    - Update/Run `tests/unit/CerrarEjercicioFiscal.test.js` to ensure the fix works.
