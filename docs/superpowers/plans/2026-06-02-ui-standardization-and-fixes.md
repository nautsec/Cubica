# UI Standardization and Bug Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Standardize list views (Providers, PO, Fixed Assets), fix the `c.naturaleza` error, and improve sidebar/session consistency.

**Architecture:** Hexagonal architecture following DDD principles. UI changes follow BEM and custom `data-search` client-side filtering.

**Tech Stack:** Node.js, Express, EJS, JWT, Sequelize.

---

### Task 1: Fix CuentaContable Nature Shadowing

**Files:**
- Modify: `src/domain/contabilidad/CuentaContable.js`
- Modify: `src/infrastructure/repositories/SequelizeCuentaRepository.js`
- Test: `tests/unit/CerrarEjercicioFiscal.test.js`

- [ ] **Step 1: Write a failing test for CerrarEjercicioFiscal**

```javascript
// Add this to a new test file or existing one
import { expect } from 'chai';
import { CuentaContable } from '../../src/domain/contabilidad/CuentaContable.js';

describe('CuentaContable shadowing', () => {
  it('should call naturaleza() method without error', () => {
    const cuenta = new CuentaContable({
      codigo: '1.1',
      nombre: 'Test',
      tipo: 'activo',
      naturaleza: 'deudora'
    });
    expect(cuenta.naturaleza()).to.equal('deudor');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test tests/unit/CerrarEjercicioFiscal.test.js` (or similar)

- [ ] **Step 3: Rename internal property in CuentaContable**

```javascript
// src/domain/contabilidad/CuentaContable.js
export class CuentaContable {
  constructor({ id, codigo, nombre, tipo, naturaleza, nivel, codigoPadre, esDetalle, activa }) {
    this.id = id ?? null;
    this.codigo = codigo;
    this.nombre = nombre;
    this.tipo = tipo;
    // Rename to _naturaleza to avoid shadowing the method
    this._naturaleza = naturaleza ?? CuentaContable.naturalezaPorTipo(tipo);
    this.nivel = nivel ?? 1;
    this.codigoPadre = codigoPadre ?? null;
    this.esDetalle = esDetalle ?? true;
    this.activa = activa ?? true;
  }

  naturaleza() {
    return this._naturaleza === 'deudora' ? 'deudor' : 'acreedor';
  }
}
```

- [ ] **Step 4: Update SequelizeCuentaRepository mapper**

```javascript
// src/infrastructure/repositories/SequelizeCuentaRepository.js
// Update #toEntity and save methods to use the correct property names if needed
// Actually, toJSON() might still return 'naturaleza' if the DB column is named that way.
// Ensure constructor in CuentaContable handles the mapping correctly.
```

- [ ] **Step 5: Run tests to verify it passes**

- [ ] **Step 6: Commit**

```bash
git add src/domain/contabilidad/CuentaContable.js src/infrastructure/repositories/SequelizeCuentaRepository.js
git commit -m "fix: resolve naturaleza property shadowing in CuentaContable"
```

---

### Task 2: Enrich JWT with User Name

**Files:**
- Modify: `src/application/auth/Login.js`

- [ ] **Step 1: Update Login payload**

```javascript
// src/application/auth/Login.js
// Inside ejecutar() method
const token = jwt.sign(
  {
    id: usuario.id,
    nombre: usuario.nombre, // Add this
    email: usuario.email,
    rol: usuario.rol,
    esSuperAdmin: usuario.esSuperAdmin,
    permisos: usuario.permisosRbac,
  },
  secret,
  { expiresIn: process.env.JWT_EXPIRES_IN ?? '8h' },
);
```

- [ ] **Step 2: Commit**

```bash
git add src/application/auth/Login.js
git commit -m "feat: include user name in JWT payload"
```

---

### Task 3: Fix Sidebar Navigation Persistence

**Files:**
- Modify: `src/interface/http/app.js`

- [ ] **Step 1: Add missing routes to resolveActiveNavigation**

```javascript
// src/interface/http/app.js
function resolveActiveNavigation(pathname) {
  // ... existing
  if (pathname.startsWith('/admin/usuarios')) return { activeSection: 'usuarios', activeSubsection: null };
  if (pathname.startsWith('/admin/roles')) return { activeSection: 'admin-roles', activeSubsection: null };
  // ...
}
```

- [ ] **Step 2: Verify sidebar links in sidebar.ejs**

Ensure the links for Usuarios and Roles use the correct section names.

- [ ] **Step 3: Commit**

```bash
git add src/interface/http/app.js
git commit -m "fix: maintain sidebar state for admin users and roles views"
```

---

### Task 4: Standardize Providers UI

**Files:**
- Modify: `src/interface/views/gastos/proveedores/lista.ejs`
- Create: `public/js/gastos/proveedores.js`

- [ ] **Step 1: Update lista.ejs to use table-card__toolbar**

Remove the `form GET` and replace with the real-time search input.
Add `data-search` to the `tr`.

- [ ] **Step 2: Create proveedores.js**

Copy logic from `public/js/gastos/lista.js` for real-time filtering.

- [ ] **Step 3: Commit**

```bash
git add src/interface/views/gastos/proveedores/lista.ejs public/js/gastos/proveedores.js
git commit -m "style: standardize providers list view and implement real-time search"
```

---

### Task 5: Standardize Purchase Orders UI

**Files:**
- Modify: `src/interface/views/gastos/ordenes-compra/lista.ejs`
- Create: `public/js/gastos/ordenes-compra.js`

- [ ] **Step 1: Update lista.ejs structure**

- [ ] **Step 2: Create client-side JS**

- [ ] **Step 3: Commit**

```bash
git add src/interface/views/gastos/ordenes-compra/lista.ejs public/js/gastos/ordenes-compra.js
git commit -m "style: standardize purchase orders list view"
```

---

### Task 6: Standardize Fixed Assets UI

**Files:**
- Modify: `src/interface/views/contabilidad/activos-fijos.ejs`
- Modify: `public/js/contabilidad/activos-fijos.js`

- [ ] **Step 1: Update template and JS**

- [ ] **Step 2: Commit**

```bash
git add src/interface/views/contabilidad/activos-fijos.ejs public/js/contabilidad/activos-fijos.js
git commit -m "style: standardize fixed assets list view"
```

---

### Task 7: Verification

- [ ] **Step 1: Run all tests**

Run: `npm test`

- [ ] **Step 2: Manual Check**
- Login again to refresh JWT.
- Check Sidebar name.
- Check Providers/PO/Fixed Assets search.
- Check Sidebar persistence in Admin views.
- Try "Cierre Fiscal".
