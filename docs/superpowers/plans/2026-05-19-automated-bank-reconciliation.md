# Automated Bank Reconciliation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement automatic bank reconciliation (mixed logic: RUT and Name) with audit flags and UI indicators.

**Architecture:** Extend `movimientos_bancarios` schema. Create `AutoConciliarMovimientos` use case leveraging existing `ObtenerSugerenciasConciliacion`. Integrate into import flow.

**Tech Stack:** Node.js, Sequelize, EJS.

---

### Task 1: Database Migration & Domain Update

**Files:**
- Create: `src/infrastructure/database/migrations/20260519_000054_mejoras-conciliacion-auto.js`
- Modify: `src/domain/banco/MovimientoBancario.js`
- Modify: `src/infrastructure/database/models/MovimientoBancarioModel.js`
- Modify: `src/infrastructure/repositories/SequelizeMovimientoBancarioRepository.js`

- [ ] **Step 1: Create migration file**
Add `metodo_conciliacion` (string), `conciliado_por` (string), and `fecha_conciliacion` (date) to `movimientos_bancarios`.
- [ ] **Step 2: Update Domain Entity**
Update `MovimientoBancario` constructor and properties to include new fields.
- [ ] **Step 3: Update Sequelize Model**
Add new fields to `MovimientoBancarioModel.js`.
- [ ] **Step 4: Update Repository**
Ensure `#toEntity` and `conciliar` methods support the new fields.
- [ ] **Step 5: Run migration**
Run `npm run migrate`.
- [ ] **Step 6: Commit**
`git commit -m "infra: add audit fields for automated reconciliation"`

### Task 2: Implement AutoConciliarMovimientos Use Case

**Files:**
- Create: `src/application/banco/AutoConciliarMovimientos.js`

- [ ] **Step 1: Create the use case**
Implement logic to iterate over un-reconciled movements, get suggestions, and apply reconciliation if a unique high-confidence match (Level 3 or 2) is found.
- [ ] **Step 2: Commit**
`git commit -m "feat: implement AutoConciliarMovimientos use case"`

### Task 3: Integration with Import Flow

**Files:**
- Modify: `src/application/banco/ImportarCartolaBCI.js`

- [ ] **Step 1: Trigger auto-reconciliation after import**
Instantiate `AutoConciliarMovimientos` and call it at the end of `ejecutar`.
- [ ] **Step 2: Commit**
`git commit -m "feat: trigger auto-reconciliation after BCI import"`

### Task 4: UI Updates (Professional [A] Marker)

**Files:**
- Modify: `src/interface/views/banco/lista.ejs`
- Modify: `public/css/components.css`

- [ ] **Step 1: Update CSS**
Add styles for `.badge--auto` (Blue/Teal) and `.badge--manual` (Gray).
- [ ] **Step 2: Update EJS Template**
Show `[A]` for automated and `[M]` for manual reconciliations in the movements table.
- [ ] **Step 3: Commit**
`git commit -m "ui: show [A] marker for automated reconciliations"`

### Task 5: Final Validation

**Files:**
- Create: `tests/integration/auto_reconciliation.test.js`

- [ ] **Step 1: Create integration test**
Verify that a movement with a matching RUT in the description is automatically reconciled after import or manual trigger.
- [ ] **Step 2: Commit**
`git commit -m "test: verify automated reconciliation logic"`
