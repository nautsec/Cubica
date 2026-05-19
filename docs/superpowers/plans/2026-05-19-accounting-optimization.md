# Accounting Reports Optimization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move filtering and aggregation logic from Node.js memory to SQL queries to improve performance and scalability of financial reports.

**Architecture:** Extend repository `listar` and `obtenerMovimientos` methods with SQL range filters. Refactor use cases to delegate filtering to the database.

**Tech Stack:** Node.js, Sequelize, PostgreSQL.

---

### Task 1: Repository Enhancements (SQL Filtering)

**Files:**
- Modify: `src/infrastructure/repositories/SequelizeFacturaRepository.js`
- Modify: `src/infrastructure/repositories/SequelizeAsientoRepository.js`

- [ ] **Step 1: Update SequelizeFacturaRepository.js**
Modify `listar(filtros)` to support `fechaInicio`, `fechaFin`, and `estadoNot` (to exclude 'anulado').
- [ ] **Step 2: Update SequelizeAsientoRepository.js (obtenerMovimientosPorCuenta)**
Accept `fechaInicio` and `fechaFin` parameters. Use them in the `where` clause of the associated `AsientoContableModel`.
- [ ] **Step 3: Update SequelizeAsientoRepository.js (obtenerSaldosPorCuenta)**
Add a new method `obtenerSaldoAcumuladoAntesDe(cuentaId, fecha)` using `sequelize.fn('SUM')` to calculate initial balances.
- [ ] **Step 4: Commit**
`git commit -m "infra: implement date-range filtering in accounting repositories"`

### Task 2: Refactor VAT Declaration (ObtenerDeclaracionIVA)

**Files:**
- Modify: `src/application/contabilidad/ObtenerDeclaracionIVA.js`

- [ ] **Step 1: Remove in-memory filtering**
Replace the `.filter()` call with a direct repository call using the calculated `inicioMes` and `finMes`.
- [ ] **Step 2: Optimize Gasto fetching**
Ensure `gastoRepo.listar({ periodo })` is also using database-level filtering.
- [ ] **Step 3: Commit**
`git commit -m "feat: optimize VAT declaration fetching logic"`

### Task 3: Refactor General Ledger (ObtenerLibroMayor)

**Files:**
- Modify: `src/application/contabilidad/ObtenerLibroMayor.js`

- [ ] **Step 1: Update input parameters**
Modify `ejecutar` to accept `fechaInicio` and `fechaFin`.
- [ ] **Step 2: Implement Initial Balance logic**
Call the new repository method to get the accumulated balance before `fechaInicio`.
- [ ] **Step 3: Update accumulation loop**
Start the running balance from the Initial Balance instead of zero.
- [ ] **Step 4: Commit**
`git commit -m "feat: optimize ledger report with initial balance and ranges"`

### Task 4: Validation & Verification

**Files:**
- Create: `tests/integration/accounting_optimization.test.js`

- [ ] **Step 1: Verify VAT calculation**
Ensure the optimized query returns the same result as the manual filter for a specific month.
- [ ] **Step 2: Verify Ledger quadrature**
Ensure `Initial Balance + Movements = Final Balance` works correctly with date ranges.
- [ ] **Step 3: Commit**
`git commit -m "test: verify optimized accounting reports"`
