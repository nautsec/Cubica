# Year-End Closing Automation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Automate the creation of a massive 'cierre' (closing) entry to zero out P&L accounts (Income, Costs, Expenses) and transfer the result to Equity.

**Architecture:** New application use case `CerrarEjercicioFiscal`. Integration with existing P&L and Balance logic. New UI section in Accounting.

**Tech Stack:** Node.js, Sequelize, EJS.

---

### Task 1: Use Case & Validation Logic

**Files:**
- Create: `src/application/contabilidad/CerrarEjercicioFiscal.js`
- Modify: `src/domain/contabilidad/AsientoContable.js`

- [ ] **Step 1: Implement CerrarEjercicioFiscal.js**
Logic: Get all P&L account balances for a period. Identify closing account (Utility `3.2.01.001` or Loss `3.2.02.001`). Construct a new `AsientoContable` of type `cierre`.
- [ ] **Step 2: Update AsientoContable domain**
Add validation to ensure only one closing entry exists per period and prevent changes to closed periods if applicable.
- [ ] **Step 3: Commit**
`git commit -m "feat: implement CerrarEjercicioFiscal use case and closing logic"`

### Task 2: Controller & UI Integration

**Files:**
- Modify: `src/interface/http/contabilidad/ContabilidadController.js`
- Modify: `src/interface/http/contabilidad/contabilidadRouter.js`
- Create: `src/interface/views/contabilidad/cierre-ejercicio.ejs`

- [ ] **Step 1: Add routes for closing**
Add `GET /contabilidad/cierre` and `POST /contabilidad/cierre`.
- [ ] **Step 2: Implement Controller handlers**
`formularioCierre`: render the view with potential balances.
`ejecutarCierre`: call the use case and redirect with success message.
- [ ] **Step 3: Create EJS view**
Build a professional interface to select the year and preview the closing entry lines.
- [ ] **Step 4: Commit**
`git commit -m "ui: add closing exercise interface and controller handlers"`

### Task 3: Final Validation

**Files:**
- Create: `tests/integration/fiscal_year_closing.test.js`

- [ ] **Step 1: Create integration test**
Scenario: Create movements in income and expense accounts. Run closing. Verify that the Ledger for those accounts is now zero. Verify that the Equity account now has the correct net result.
- [ ] **Step 2: Commit**
`git commit -m "test: verify fiscal year closing automation"`
