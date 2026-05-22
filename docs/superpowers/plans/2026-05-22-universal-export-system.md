# Universal Export System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a centralized system to export all relevant ERP data to Excel and PDF formats.

**Architecture:** Create an `ExportService` and `ExcelGenerator`. Update controllers to include export routes and views to include export buttons.

**Tech Stack:** Node.js, Carbone (Excel), Puppeteer (PDF), EJS.

---

### Task 1: Core Export Infrastructure

**Files:**
- Create: `src/infrastructure/services/ExcelGenerator.js`
- Create: `src/infrastructure/services/ExportService.js`
- Create folder: `src/infrastructure/templates/xlsx/`

- [ ] **Step 1: Implement ExcelGenerator**
Wrap `carbone.render` in a class that handles template loading and returns a buffer.

- [ ] **Step 2: Implement ExportService**
Create a facade that provides `toExcel` and `toPdf` methods.

- [ ] **Step 3: Commit Infrastructure**
```bash
git add src/infrastructure/services/
git commit -m "feat: add core export service and excel generator"
```

### Task 2: Integration - Facturación (Invoices)

**Files:**
- Modify: `src/interface/http/facturacion/FacturacionController.js`
- Modify: `src/interface/http/facturacion/facturacionRouter.js`
- Modify: `src/interface/views/facturacion/lista.ejs`

- [ ] **Step 1: Add export methods to Controller**
Add `exportarExcel` and `exportarPdf` methods. They should fetch filtered data and call `ExportService`.

- [ ] **Step 2: Update Router**
Add routes: `/facturacion/exportar/excel` and `/facturacion/exportar/pdf`.

- [ ] **Step 3: Update View**
Add the "Exportar" dropdown button to the page header or toolbar.

- [ ] **Step 4: Commit Facturación Integration**
```bash
git add src/interface/http/facturacion/ src/interface/views/facturacion/
git commit -m "feat: implement export functionality for Invoices"
```

### Task 3: Integration - Contabilidad (Accounting)

**Files:**
- Modify: `src/interface/http/contabilidad/ContabilidadController.js`
- Modify: `src/interface/http/contabilidad/contabilidadRouter.js`
- Modify: `src/interface/views/contabilidad/libro-diario.ejs`
- Modify: `src/interface/views/contabilidad/balance-comprobacion.ejs`

- [ ] **Step 1: Implement Exports for Libro Diario**
Add Excel and PDF export handlers.

- [ ] **Step 2: Implement Exports for Balance de Comprobación**
Ensure the tabular data is correctly mapped to the export service.

- [ ] **Step 3: Commit Accounting Integration**
```bash
git add src/interface/http/contabilidad/ src/interface/views/contabilidad/
git commit -m "feat: implement export functionality for accounting reports"
```

### Task 4: Rollout to other modules (RRHH, Inventory, Expenses)

- [ ] **Step 1: Add export logic to GastosController**
- [ ] **Step 2: Add export logic to RrhhController (Employees & Payroll)**
- [ ] **Step 3: Add export logic to InventarioController (Stock Valuation)**
- [ ] **Step 4: Commit Final Rollout**
```bash
git commit -m "feat: complete universal export rollout to all relevant modules"
```
