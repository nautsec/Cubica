# Role Management Controller & Routes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the backend controller logic and routes for Role Management, and create the Role List view.

**Architecture:** Hexagonal Architecture (Interface Layer). Controller interacts directly with Sequelize models (consistent with existing AdminController patterns).

**Tech Stack:** Node.js, Express, Sequelize, EJS.

---

### Task 1: Update AdminController.js with Role Methods

**Files:**
- Modify: `src/interface/http/admin/AdminController.js`

- [ ] **Step 1: Add imports for RolModel**

```javascript
import RolModel from '../../../infrastructure/database/models/RolModel.js';
```

- [ ] **Step 2: Implement `listaRoles` method**

```javascript
export const listaRoles = async (_req, res) => {
  const roles = await RolModel.findAll({
    include: [{
      model: UsuarioModel,
      as: 'usuarios',
      attributes: ['id']
    }],
    order: [['nombre', 'ASC']]
  });
  
  const rolesData = roles.map(r => ({
    ...r.get({ plain: true }),
    userCount: r.usuarios?.length || 0
  }));

  res.render('admin/roles/lista', {
    title: 'Gestión de Roles (RBAC)',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Roles', href: '/admin/roles' }],
    roles: rolesData,
    exito: false
  });
};
```

- [ ] **Step 3: Implement form and action stubs**

```javascript
export const formularioCrearRol = (_req, res) => {
  res.render('admin/roles/crear', {
    title: 'Nuevo Rol',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Roles', href: '/admin/roles' }, { label: 'Nuevo', href: '/admin/roles/nuevo' }],
    errores: []
  });
};

export const crearRol = async (req, res) => {
  // TODO: Implement validation and creation
  res.redirect('/admin/roles');
};

export const formularioEditarRol = async (req, res) => {
  const { id } = req.params;
  const rol = await RolModel.findByPk(id);
  if (!rol) return res.status(404).render('404', { title: 'No encontrado', breadcrumb: [] });

  res.render('admin/roles/editar', {
    title: 'Editar Rol',
    breadcrumb: [...BREADCRUMB_BASE, { label: 'Roles', href: '/admin/roles' }, { label: 'Editar', href: '#' }],
    rol,
    errores: []
  });
};

export const editarRol = async (req, res) => {
  // TODO: Implement update
  res.redirect('/admin/roles');
};

export const eliminarRol = async (req, res) => {
  const { id } = req.params;
  const rol = await RolModel.findByPk(id);
  if (rol && !rol.esSistema) {
    await rol.destroy();
  }
  res.redirect('/admin/roles');
};
```

- [ ] **Step 4: Commit controller changes**

```bash
git add src/interface/http/admin/AdminController.js
git commit -m "feat: add role management methods to AdminController"
```

---

### Task 2: Update adminRouter.js

**Files:**
- Modify: `src/interface/http/admin/adminRouter.js`

- [ ] **Step 1: Import requirePermission and new methods**

```javascript
import { requireAuth, requireRol, requirePermission } from '../middleware/authMiddleware.js';
import {
  // ... existing imports
  listaRoles,
  formularioCrearRol,
  crearRol,
  formularioEditarRol,
  editarRol,
  eliminarRol
} from './AdminController.js';
```

- [ ] **Step 2: Add role routes**

```javascript
// Gestión de Roles (RBAC)
router.get('/roles', requirePermission('admin:usuarios'), listaRoles);
router.get('/roles/nuevo', requirePermission('admin:usuarios'), formularioCrearRol);
router.post('/roles/nuevo', requirePermission('admin:usuarios'), crearRol);
router.get('/roles/:id/editar', requirePermission('admin:usuarios'), formularioEditarRol);
router.post('/roles/:id/editar', requirePermission('admin:usuarios'), editarRol);
router.post('/roles/:id/eliminar', requirePermission('admin:usuarios'), eliminarRol);
```

- [ ] **Step 3: Commit router changes**

```bash
git add src/interface/http/admin/adminRouter.js
git commit -m "feat: add role management routes"
```

---

### Task 3: Create roles/lista.ejs view

**Files:**
- Create: `src/interface/views/admin/roles/lista.ejs`

- [ ] **Step 1: Implement the view**

```html
<%- include('../../partials/head', { extraCss: ['/css/admin.css'] }) %>

<body class="app">
    <%- include('../../partials/sidebar') %>
    <div class="app__main">
        <%- include('../../partials/topbar') %>
        <main class="app__content">
            <div class="page-header">
                <div>
                    <h1 class="page-header__title">Gestión de Roles</h1>
                    <span class="page-header__subtitle">Definición de perfiles de acceso y permisos (RBAC)</span>
                </div>
                <div class="page-header__actions">
                    <a href="/admin/roles/nuevo" class="btn btn--primary">
                        <i class="fas fa-plus"></i> Nuevo Rol
                    </a>
                </div>
            </div>

            <div class="table-card">
                <div class="table-card__toolbar">
                    <div class="toolbar__actions">
                        <span class="table-card__count">
                            <%= roles.length %> rol<%= roles.length !== 1 ? 'es' : '' %>
                        </span>
                    </div>
                </div>

                <div class="table-wrapper">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th class="data-table__th">Nombre del Rol</th>
                                <th class="data-table__th">Descripción</th>
                                <th class="data-table__th">Usuarios</th>
                                <th class="data-table__th">Tipo</th>
                                <th class="data-table__th data-table__th--actions">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            <% roles.forEach(function(r) { %>
                                <tr>
                                    <td class="data-table__td">
                                        <strong><%= r.nombre %></strong>
                                    </td>
                                    <td class="data-table__td">
                                        <%= r.descripcion || '—' %>
                                    </td>
                                    <td class="data-table__td">
                                        <span class="badge badge--gray"><%= r.userCount %></span>
                                    </td>
                                    <td class="data-table__td">
                                        <% if (r.esSistema) { %>
                                            <span class="badge badge--blue"><i class="fas fa-lock"></i> Sistema</span>
                                        <% } else { %>
                                            <span class="badge badge--teal">Personalizado</span>
                                        <% } %>
                                    </td>
                                    <td class="data-table__td data-table__td--actions">
                                        <a href="/admin/roles/<%= r.id %>/editar" class="btn btn--sm btn--ghost">Editar</a>
                                        <% if (!r.esSistema) { %>
                                            <form action="/admin/roles/<%= r.id %>/eliminar" method="POST" style="display:inline" onsubmit="return confirm('¿Eliminar este rol?')">
                                                <button type="submit" class="btn btn--sm btn--ghost btn--danger">Eliminar</button>
                                            </form>
                                        <% } %>
                                    </td>
                                </tr>
                            <% }) %>
                        </tbody>
                    </table>
                </div>
            </div>
        </main>
    </div>
</body>
</html>
```

- [ ] **Step 2: Commit view**

```bash
git add src/interface/views/admin/roles/lista.ejs
git commit -m "feat: add role list view"
```
