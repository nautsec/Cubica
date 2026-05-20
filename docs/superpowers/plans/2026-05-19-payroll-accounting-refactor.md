# Payroll Accounting Refactor & UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Professionalize payroll accounting using a two-stage accrual model (Centralization + Payment) and update the UI to show detailed cost breakdowns.

**Architecture:** Refactor `AccountingSubscribers` for `LIQUIDACION_GENERADA` and `LIQUIDACION_PAGADA`. Update Domain/Application to support full data transfer. Enhance EJS views.

**Tech Stack:** Node.js, Sequelize, EJS.

---

### Task 1: Accounting Subscribers Refactor

**Files:**
- Modify: `src/infrastructure/events/AccountingSubscribers.js`

- [ ] **Step 1: Implement Centralization Subscriber**
Subscribe to `LIQUIDACION_GENERADA`. Create an entry:
  - Debit: `5.2.01.001` (Total Haberes)
  - Credit: `2.1.03.001` (Liquido), `2.1.03.003` (AFP + Salud + Other Deductions), `2.1.02.004` (Tax).
- [ ] **Step 2: Refactor Payment Subscriber**
Update `LIQUIDACION_PAGADA` to only do:
  - Debit: `2.1.03.001` (Sueldos por Pagar)
  - Credit: `1.1.01.001` (Caja/Banco)
- [ ] **Step 3: Commit**
`git commit -m "feat: implement two-stage payroll accounting in subscribers"`

### Task 2: Application Layer Data Support

**Files:**
- Modify: `src/application/rrhh/GenerarLiquidacion.js`
- Modify: `src/application/rrhh/CambiarEstadoLiquidacion.js`

- [ ] **Step 1: Update GenerarLiquidacion event data**
Ensure `eventBus.publish('LIQUIDACION_GENERADA', ...)` includes all fields (montoAfp, montoSalud, montoImpuesto, totalHaberes, etc.).
- [ ] **Step 2: Update CambiarEstadoLiquidacion event data**
Ensure `LIQUIDACION_PAGADA` event carries the required fields for the payment entry.
- [ ] **Step 3: Commit**
`git commit -m "feat: enhance liquidacion event payloads for accounting"`

### Task 3: UI Updates (EJS)

**Files:**
- Modify: `src/interface/views/rrhh/liquidaciones-lista.ejs`
- Modify: `src/interface/views/rrhh/liquidacion-detalle.ejs` (Verify actual file name)

- [ ] **Step 1: Update Liquidaciones List**
Add columns for "Total Haberes" and "Total Descuentos" to provide a quick professional overview.
- [ ] **Step 2: Update Liquidacion Detail**
Improve the breakdown display: group Haberes vs Descuentos clearly. Show the "Neto a Pagar" with larger emphasis.
- [ ] **Step 3: Commit**
`git commit -m "ui: update payroll views with detailed haberes and descuentos"`

### Task 4: Final Validation

**Files:**
- Create: `tests/integration/payroll_accounting_v2.test.js`

- [ ] **Step 1: Create integration test**
Generate a liquidacion. Verify the "Centralization" entry is created with liabilities. Mark as paid. Verify the "Payment" entry clears the liability.
- [ ] **Step 2: Commit**
`git commit -m "test: verify professional payroll accounting flow"`
