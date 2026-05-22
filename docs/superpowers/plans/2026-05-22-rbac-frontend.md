# Dynamic RBAC Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the visual management interface for Roles and Permissions, including the Permission Matrix and multi-role user assignment.

**Architecture:** Extend `AdminController` to handle Role CRUD. Create new EJS views for Role listing and editing. Update the User edit view to support the new RBAC structure.

**Tech Stack:** Node.js, Express, EJS, Sequelize.

---

### Task 1: Role Management Controller & Routes

**Files:**
- Modify: `src/interface/http/admin/AdminController.js`
- Modify: `src/interface/http/admin/adminRouter.js`
- Create: `src/interface/views/admin/roles/lista.ejs`

- [ ] **Step 1: Add Role methods to AdminController.js**
Add `listaRoles`, `formularioCrearRol`, `crearRol`, `formularioEditarRol`, `editarRol`, and `eliminarRol`.
Ensure `listaRoles` includes the count of users per role.

- [ ] **Step 2: Update adminRouter.js**
Add routes for `/roles`, `/roles/nuevo`, `/roles/:id/editar`, etc., protected by `requirePermission('admin:usuarios')`.

- [ ] **Step 3: Create roles/lista.ejs view**
Display a table with role names, descriptions, user counts, and actions (Edit, Clone, Delete).

- [ ] **Step 4: Commit**
```bash
git add src/interface/http/admin/ src/interface/views/admin/roles/
git commit -m "feat: add role management base logic and list view"
```

### Task 2: The Permission Matrix (Role Editor)

**Files:**
- Create: `src/interface/views/admin/roles/editar.ejs`
- Modify: `src/interface/http/admin/AdminController.js`

- [ ] **Step 1: Implement Matrix Logic in Controller**
Update `formularioEditarRol` to fetch all available `Permiso` grouped by `modulo`.

- [ ] **Step 2: Create roles/editar.ejs view**
Render the name/description fields and the **Matrix of Checkboxes** grouped by module.
Add "Select All" helper per module.

- [ ] **Step 3: Implement Update Logic**
Update `editarRol` and `crearRol` to handle the array of permission IDs coming from checkboxes. Use `rol.setPermisos(permissionIds)`.

- [ ] **Step 4: Commit**
```bash
git add src/interface/http/admin/AdminController.js src/interface/views/admin/roles/editar.ejs
git commit -m "feat: implement permission matrix for role editing"
```

### Task 3: Update User Management UI

**Files:**
- Modify: `src/interface/views/admin/usuarios/editar.ejs`
- Modify: `src/interface/http/admin/AdminController.js`

- [ ] **Step 1: Update User Edit Controller**
In `formularioEditarUsuario`, fetch all available `Roles` and the current user's `RolesRbac`.
In `editarUsuario`, handle the array of role IDs and the `esSuperAdmin` toggle.

- [ ] **Step 2: Update usuarios/editar.ejs view**
Replace the role dropdown with checkboxes for multiple roles.
Add the "Super Administrator" switch.

- [ ] **Step 3: Commit**
```bash
git add src/interface/http/admin/AdminController.js src/interface/views/admin/usuarios/editar.ejs
git commit -m "feat: update user editor for multi-role assignment"
```

### Task 4: Clone Role Feature

**Files:**
- Modify: `src/interface/http/admin/AdminController.js`
- Modify: `src/interface/http/admin/adminRouter.js`

- [ ] **Step 1: Implement cloneRol method**
Add a method that fetches a source role's permissions and renders the "New Role" form pre-filled with them.

- [ ] **Step 2: Add Route**
`router.get('/roles/:id/clonar', ...)`

- [ ] **Step 3: Commit**
```bash
git commit -m "feat: add clone role functionality"
```
