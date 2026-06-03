# Standardize Providers UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Standardize the Providers list view to match the "Gastos" module pattern, implementing real-time search and unified CSS.

**Architecture:** Update the EJS template to use standardized UI components and create a companion JavaScript module for real-time client-side filtering.

**Tech Stack:** EJS, JavaScript (ESM), CSS.

---

### Task 1: Update Providers List View (EJS)

**Files:**
- Modify: `src/interface/views/gastos/proveedores/lista.ejs`

- [ ] **Step 1: Replace search form with standardized toolbar**

Update the `<div class="table-card">` content to use the `.table-card__toolbar` structure with a real-time search input instead of a full form submission.

```html
<div class="table-card">
    <div class="table-card__toolbar" style="background: #f8f9fb;">
        <div style="flex: 1;">
            <input type="search" id="buscador" class="input input--sm input--search"
                placeholder="Búsqueda rápida (RUT, razón social o nombre fantasía)…" />
        </div>
        <div class="toolbar__actions">
            <a href="/proveedores/nuevo" class="btn btn--primary">+ Nuevo Proveedor</a>
        </div>
    </div>
    ...
</div>
```

- [ ] **Step 2: Add data-search attributes and ID to table**

Add `id="tablaProveedores"` to the table and `data-search` to each row.

```html
<table class="data-table" id="tablaProveedores">
    ...
    <tr class="data-table__row" data-search="<%= p.rut.toLowerCase() %> <%= p.razonSocial.toLowerCase() %> <%= (p.nombreFantasia || '').toLowerCase() %>">
    ...
</tr>
```

- [ ] **Step 3: Include the script tag**

Add the script tag at the end of the file.

```html
<script type="module" src="/js/gastos/proveedores.js" defer></script>
```

- [ ] **Step 4: Commit EJS changes**

```bash
git add src/interface/views/gastos/proveedores/lista.ejs
git commit -m "ui: standardize providers list view template"
```

### Task 2: Create Providers JavaScript Module

**Files:**
- Create: `public/js/gastos/proveedores.js`

- [ ] **Step 1: Implement real-time search logic**

Create the file with the following content:

```javascript
/**
 * proveedores.js — Lógica cliente para la tabla de proveedores
 * ESM6 · Sin variables globales
 */
(() => {
  const buscador = document.getElementById('buscador');
  const tabla = document.getElementById('tablaProveedores');

  // Búsqueda en tiempo real
  buscador?.addEventListener('input', () => {
    const query = buscador.value.toLowerCase().trim();
    tabla?.querySelectorAll('tr[data-search]').forEach((row) => {
      const match = row.dataset.search.includes(query);
      row.hidden = !match;
    });
  });
})();
```

- [ ] **Step 2: Commit JS changes**

```bash
git add public/js/gastos/proveedores.js
git commit -m "ui: add real-time search to providers list"
```

### Task 3: Verification

- [ ] **Step 1: Verify UI changes**

Open the providers list in the browser (if possible) and check that the search bar works in real-time. Since we are in a CLI, we can verify the files exist and have the correct content.

- [ ] **Step 2: Commit all changes**

```bash
git status
```
