# Dynamic RBAC Frontend Design Specification

## 1. Objective
Provide a visual interface within the Administration module to manage Roles, assign granular Permissions using a matrix layout, and assign multiple roles to users.

## 2. New Views & Components

### A. Role Management Dashboard (`/admin/roles`)
*   **List View**: A standard table showing:
    *   Role Name (e.g., "Warehouse Supervisor")
    *   Description
    *   User count (number of users currently holding this role)
    *   System flag (locked icons for system-protected roles)
*   **Actions**: 
    *   Create New Role
    *   Edit
    *   Delete (restricted for system roles)
    *   **Clone**: Creates a new role form pre-filled with the source role's permissions.

### B. Role Editor (The Permission Matrix)
*   **Header**: Name and Description fields.
*   **Matrix Layout**:
    *   Rows grouped by **Module** (e.g., "Sales", "Inventory").
    *   Each module contains a list of checkboxes for specific permissions.
    *   "Select All" toggle per module for efficiency.
*   **Visual Logic**: Checkboxes represent the link between the Role and the Permiso in the `RolPermiso` junction table.

### C. User Editor Update (`/admin/usuarios/:id/editar`)
*   **Replacement**: The old single-selection dropdown for "Role" will be replaced by a **Role Selection Card**.
*   **Layout**: A list of checkboxes (or tags) showing all available roles.
*   **Super Admin Toggle**: A distinct switch to grant/revoke the `es_super_admin` flag (only editable by other Super Admins).

## 3. Interaction & Frontend Logic
*   **Dynamic UI Masking**: Navigation menus and action buttons (e.g., "Emit DTE") will be conditionally rendered based on the user's `permisos` array in the current session.
*   **Form Submission**:
    *   Role creation/edit will send an array of permission IDs.
    *   User edit will send an array of role IDs.

## 4. Route Protection (Frontend)
*   All RBAC management routes will be protected by the `admin:usuarios` permission (or `es_super_admin`).

## 5. Mockup Structure (Textual)
```
[ Module: Ventas ]
[ ] Ver     [ ] Gestionar    [ ] Pagar    [ ] Emitir DTE

[ Module: Inventario ]
[ ] Ver     [ ] Movimientos  [ ] Gestionar [ ] Emitir Guía
```

---
*Next step: Implement controllers for Role management and update EJS templates.*
