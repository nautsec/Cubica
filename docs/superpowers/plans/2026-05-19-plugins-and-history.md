# Plugins System & History Tracking Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Automate RRHH change auditing (Historial Laboral) and implement a decoupled Plugin System for external billing, starting with **Facto (Koywe)**.

**Architecture:** 
1. **History:** Interceptor pattern in `ActualizarEmpleado` use case.
2. **Plugins:** Strategy/Adapter pattern. New folder `src/infrastructure/plugins/`. Centralized `PluginRegistry` to load the active provider.

**Tech Stack:** Node.js, Sequelize, Facto REST API (Axios/Fetch).

---

### Task 1: Automated Labor History Tracking

**Files:**
- Modify: `src/application/rrhh/ActualizarEmpleado.js`
- Create: `src/infrastructure/repositories/SequelizeHistorialLaboralRepository.js`

- [ ] **Step 1: Create HistorialLaboral Repository**
Implement `guardar(entrada)` using `HistorialLaboralModel`.
- [ ] **Step 2: Update ActualizarEmpleado Use Case**
Load current employee state. Compare `sueldoBase`, `cargo`, `departamento`. If different, create an entry in `historial_laboral` before saving the employee.
- [ ] **Step 3: Commit**
`git commit -m "feat: implement automatic history tracking for RRHH changes"`

### Task 2: Plugin System Core & Configuration

**Files:**
- Create: `src/infrastructure/plugins/PluginRegistry.js`
- Create: `src/infrastructure/plugins/IBillingPlugin.js` (Interface reference)
- Modify: `src/infrastructure/database/models/ConfiguracionModel.js`

- [ ] **Step 1: Update Configuration Schema**
Ensure `configuracion` table has `billing_plugin_active` (string) and `billing_plugin_config` (json).
- [ ] **Step 2: Implement PluginRegistry**
Create a class that loads the correct plugin based on configuration.
- [ ] **Step 3: Commit**
`git commit -m "infra: implement base plugin registry and config support"`

### Task 3: Facto (Koywe) Plugin Implementation

**Files:**
- Create: `src/infrastructure/plugins/facto/FactoPlugin.js`

- [ ] **Step 1: Implement FactoPlugin**
Use Koywe API: `POST /auth` for token, `POST /documents` for issuance.
Implement methods: `emitirDTE(documento)`, `consultarEstado(id)`, `obtenerPdf(id)`.
- [ ] **Step 2: Commit**
`git commit -m "feat: implement Facto (Koywe) billing plugin"`

### Task 3.1: Integration Points (Sync/Extraction)

**Files:**
- Modify: `src/interface/http/facturacion/FacturacionController.js`
- Modify: `src/interface/http/gastos/GastosController.js`

- [ ] **Step 1: Habilitar UI condicional**
In controllers, pass `pluginActivo: !!plugin` to views. In EJS, only show "Sincronizar SII" if a plugin is active.
- [ ] **Step 2: Implement Sync Route**
Create `POST /facturacion/sincronizar` that calls the active plugin's `sincronizarRCV`.
- [ ] **Step 3: Commit**
`git commit -m "feat: enable external sync features when a plugin is active"`

### Task 4: UI for Plugin Management

**Files:**
- Modify: `src/interface/views/admin/configuracion.ejs`
- Modify: `src/interface/http/admin/AdminController.js`

- [ ] **Step 1: Add Plugin Selector in UI**
Dropdown with: "Local (Desactivado)", "Facto (Koywe)". Fields for API Key/URL when Facto is selected.
- [ ] **Step 2: Commit**
`git commit -m "ui: add plugin management and configuration panel"`

### Task 5: Final Validation

**Files:**
- Create: `tests/integration/plugin_system.test.js`

- [ ] **Step 1: Test History Tracking**
Update an employee and verify the history entry is created.
- [ ] **Step 2: Test Plugin Registry**
Mock a plugin and verify it gets called instead of local logic when active.
- [ ] **Step 3: Commit**
`git commit -m "test: verify history tracking and plugin injection"`
