# Legal Payroll Automation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Automate calculation of Legal Gratification (Art. 50) and Unemployment Insurance (AFC) in the payroll module according to Chilean law.

**Architecture:** Extend `Liquidacion` domain entity with logic and constants. Update persistence and UI to support new fields.

**Tech Stack:** Node.js, Sequelize, EJS.

---

### Task 1: Domain & Infrastructure Updates

**Files:**
- Modify: `src/domain/rrhh/Liquidacion.js`
- Create: `src/infrastructure/database/migrations/20260519_000056_agregar-gratificacion-y-afc.js`
- Modify: `src/infrastructure/database/models/LiquidacionModel.js`
- Modify: `src/infrastructure/repositories/SequelizeLiquidacionRepository.js`

- [ ] **Step 1: Update Liquidacion.js (Constants & recalculate)**
Add `IMM = 500000` and calculation for Gratification (25% cap 4.75 IMM) and AFC (0.6% or 0% depending on contract).
- [ ] **Step 2: Create migration**
Add `monto_gratificacion`, `monto_afc_empleado`, `monto_afc_empleador` to `liquidaciones`.
- [ ] **Step 3: Update Model & Repository**
Map new fields and ensure they are saved/loaded correctly.
- [ ] **Step 4: Commit**
`git commit -m "infra: add support for Gratification and AFC fields"`

### Task 2: Application Layer Logic

**Files:**
- Modify: `src/application/rrhh/GenerarLiquidacion.js`

- [ ] **Step 1: Pass contract type to recalculate**
Ensure the `recalcular()` method in the entity receives the `tipoContrato` from the `Empleado` to calculate AFC correctly.
- [ ] **Step 2: Commit**
`git commit -m "feat: integrate automatic legal calculations in settlement generation"`

### Task 3: UI Updates (EJS)

**Files:**
- Modify: `src/interface/views/rrhh/liquidaciones/detalle.ejs`

- [ ] **Step 1: Update Detail View**
Show "Gratificación Legal" under Haberes. Show "Seguro Cesantía (AFC)" under Descuentos.
- [ ] **Step 2: Commit**
`git commit -m "ui: show gratification and afc in payroll details"`

### Task 4: Unit Testing for Legal Compliance

**Files:**
- Create: `tests/unit/LiquidacionLegalCalculations.test.js`

- [ ] **Step 1: Create unit tests**
Test Scenario 1: Indefinite contract (verify 0.6% AFC).
Test Scenario 2: High salary (verify Gratification cap).
Test Scenario 3: Fixed-term contract (verify 0% AFC for employee).
- [ ] **Step 2: Run tests**
`node tests/unit/LiquidacionLegalCalculations.test.js`
- [ ] **Step 3: Commit**
`git commit -m "test: verify legal payroll compliance"`
