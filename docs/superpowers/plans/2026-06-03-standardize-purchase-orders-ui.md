# Standardize Purchase Orders UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Standardize the Purchase Orders list view to match the standard pattern, implementing real-time search and unified CSS.

**Architecture:** 
- Standardize the HTML structure in `lista.ejs` using `.table-card__toolbar`.
- Implement client-side real-time search in a new ESM6 script `ordenes-compra.js`.
- Use `data-search` attributes on table rows for efficient filtering.

**Tech Stack:**
- EJS (Embedded JavaScript templates)
- Vanilla CSS (following BEM methodology)
- Vanilla JavaScript (ESM6)

---

### Task 1: Update Purchase Orders List Template

**Files:**
- Modify: `src/interface/views/gastos/ordenes-compra/lista.ejs`

- [ ] **Step 1: Update the toolbar and table structure**
Include the script at the end of the file.

```html
<%- include('../../partials/head') %>

    <body class="app">
        <%- include('../../partials/sidebar') %>
            <div class="app__main">
                <%- include('../../partials/topbar') %>
                    <main class="app__content">

                        <div class="page-header">
                            <div>
                                <h1 class="page-header__title">Órdenes de Compra</h1>
                                <span class="page-header__subtitle">Solicitudes formales de compra a proveedores</span>
                            </div>
                            <div class="page-header__actions">
                                <a href="/proveedores" class="btn btn--ghost">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                                    </svg>
                                    Proveedores
                                </a>
                                <% if (locals.usuario?.permisos?.includes('compras:gestionar')) { %>
                                <a href="/ordenes-compra/nuevo" class="btn btn--primary">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                                        <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                                    </svg>
                                    Nueva OC
                                </a>
                                <% } %>
                            </div>
                        </div>

                        <!-- Métricas del Periodo -->
                        <div class="metrics-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: var(--space-4); margin-bottom: var(--space-5);">
                            <div class="metric-card metric-card--blue">
                                <div class="metric-card__icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                                </div>
                                <div class="metric-card__info">
                                    <p class="metric-card__label">Total OC Periodo</p>
                                    <p class="metric-card__value"><%= formatCurrency(resumen.totalMonto) %></p>
                                </div>
                            </div>
                            <div class="metric-card metric-card--yellow">
                                <div class="metric-card__icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                                </div>
                                <div class="metric-card__info">
                                    <p class="metric-card__label">Enviadas</p>
                                    <p class="metric-card__value"><%= resumen.enviadas %></p>
                                </div>
                            </div>
                            <div class="metric-card metric-card--green">
                                <div class="metric-card__icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                                </div>
                                <div class="metric-card__info">
                                    <p class="metric-card__label">Recibidas</p>
                                    <p class="metric-card__value"><%= resumen.recibidas %></p>
                                </div>
                            </div>
                        </div>

                        <!-- Barra de filtros -->
                        <div class="table-card" style="margin-top: 0;">
                            <div class="table-card__toolbar" style="background: #f8f9fb;">
                                <form action="/ordenes-compra" method="GET" id="formFiltros" style="display: flex; gap: var(--space-3); flex: 1; align-items: center;">
                                    <div class="form-group" style="margin: 0; min-width: 120px;">
                                        <select name="mes" class="input input--sm" onchange="this.form.submit()">
                                            <% ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'].forEach((m, i) => { %>
                                                <option value="<%= i+1 %>" <%= filtros.mes == (i+1) ? 'selected' : '' %>><%= m %></option>
                                            <% }) %>
                                        </select>
                                    </div>
                                    <div class="form-group" style="margin: 0; min-width: 100px;">
                                        <select name="anio" class="input input--sm" onchange="this.form.submit()">
                                            <% const currentYear = new Date().getFullYear(); for(let y = currentYear; y >= currentYear - 5; y--) { %>
                                                <option value="<%= y %>" <%= filtros.anio == y ? 'selected' : '' %>><%= y %></option>
                                            <% } %>
                                        </select>
                                    </div>
                                    <div class="form-group" style="margin: 0; min-width: 140px;">
                                        <select name="estado" class="input input--sm" onchange="this.form.submit()">
                                            <option value="">Estado</option>
                                            <option value="borrador" <%=filtros.estado==='borrador' ? 'selected' : '' %>>Borrador</option>
                                            <option value="enviada" <%=filtros.estado==='enviada' ? 'selected' : '' %>>Enviada</option>
                                            <option value="recibida_parcial" <%=filtros.estado==='recibida_parcial' ? 'selected' : '' %>>Recibida Parcial</option>
                                            <option value="recibida" <%=filtros.estado==='recibida' ? 'selected' : '' %>>Recibida</option>
                                            <option value="anulada" <%=filtros.estado==='anulada' ? 'selected' : '' %>>Anulada</option>
                                        </select>
                                    </div>
                                    
                                    <div style="flex: 1;">
                                        <input type="search" id="buscador" class="input input--sm input--search"
                                            placeholder="Buscar OC por número o proveedor…" />
                                    </div>
                                </form>
                                <span class="table-card__count">
                                    <%= ordenes.length %> registros
                                </span>
                            </div>

                            <% const etiquetaEstado={ borrador: 'Borrador' , enviada: 'Enviada' ,
                                recibida_parcial: 'Recibida Parcial' , recibida: 'Recibida' , anulada: 'Anulada' }; const
                                claseEstado={ borrador: 'neutral' , enviada: 'info' , recibida_parcial: 'warning' ,
                                recibida: 'success' , anulada: 'error' }; %>

                                <% if (ordenes.length===0) { %>
                                    <div class="empty-state">
                                        <p>No se encontraron órdenes de compra en este periodo.</p>
                                    </div>
                                    <% } else { %>
                                        <div class="table-wrapper">
                                            <table class="data-table" id="tablaOC">
                                                <thead>
                                                    <tr>
                                                        <th class="data-table__th">N° OC</th>
                                                        <th class="data-table__th">Proveedor</th>
                                                        <th class="data-table__th">Emisión</th>
                                                        <th class="data-table__th">Entrega</th>
                                                        <th class="data-table__th data-table__th--right">Total</th>
                                                        <th class="data-table__th">Estado</th>
                                                        <th class="data-table__th data-table__th--actions">Acciones</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    <% ordenes.forEach(o=> { %>
                                                        <tr class="data-table__row" data-search="oc-<%= String(o.numero).padStart(4, '0' ) %> <%= (o.proveedor?.razonSocial || '').toLowerCase() %>">
                                                            <td class="data-table__td">
                                                                <a href="/ordenes-compra/<%= o.id %>" class="link">
                                                                    <strong>OC-<%= String(o.numero).padStart(4, '0' ) %></strong>
                                                                </a>
                                                            </td>
                                                            <td class="data-table__td">
                                                                <%= o.proveedor?.razonSocial ?? `ID ${o.proveedorId}` %>
                                                            </td>
                                                            <td class="data-table__td">
                                                                <%= formatDate(o.fechaEmision) %>
                                                            </td>
                                                            <td class="data-table__td">
                                                                <%= o.fechaEntregaEsperada ? formatDate(o.fechaEntregaEsperada) : '—' %>
                                                            </td>
                                                            <td class="data-table__td data-table__td--right data-table__td--mono">
                                                                <%= formatCurrency(o.montoTotal) %>
                                                            </td>
                                                            <td class="data-table__td">
                                                                <span class="status-badge status-badge--<%= claseEstado[o.estado] %>">
                                                                    <%= etiquetaEstado[o.estado] %>
                                                                </span>
                                                            </td>
                                                            <td class="data-table__td data-table__td--actions">
                                                                <a href="/ordenes-compra/<%= o.id %>" class="btn-icon" title="Ver detalle">
                                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                                                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                                                                    </svg>
                                                                </a>
                                                            </td>
                                                        </tr>
                                                        <% }) %>
                                                </tbody>
                                            </table>
                                        </div>
                                        <% } %>
                        </div>

                    </main>
            </div>
            <script type="module" src="/js/gastos/ordenes-compra.js" defer></script>
    </body>

    </html>
```

- [ ] **Step 2: Verify the template matches the reference pattern**

Check `src/interface/views/gastos/proveedores/lista.ejs` for consistency.

---

### Task 2: Create Client-Side Search Script

**Files:**
- Create: `public/js/gastos/ordenes-compra.js`

- [ ] **Step 1: Implement the real-time search logic**

```javascript
/**
 * ordenes-compra.js — Lógica cliente para la tabla de órdenes de compra
 * ESM6 · Sin variables globales
 */
(() => {
  const buscador = document.getElementById('buscador');
  const tabla = document.getElementById('tablaOC');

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

---

### Task 3: Commit Changes

- [ ] **Step 1: Commit the changes**

```bash
git add src/interface/views/gastos/ordenes-compra/lista.ejs public/js/gastos/ordenes-compra.js
git commit -m "style: standardize purchase orders list UI and add real-time search"
```
