# Event-Driven Architecture v2.0 & Atomicity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Decouple the Purchase Order reception flow and ensure atomic operations in the Inventory module using an Event-Driven Architecture.

**Architecture:** Use `EventBus` to publish `ORDEN_COMPRA_RECIBIDA`. Create modular subscribers for Inventory, Expenses, and Projects. Implement transactional support in repositories to guarantee atomicity.

**Tech Stack:** Node.js (ESM), Sequelize (PostgreSQL), EventEmitter.

---

### Task 1: Transactional Support in Repositories

**Files:**
- Modify: `src/infrastructure/repositories/SequelizeProductoRepository.js`
- Modify: `src/infrastructure/repositories/SequelizeMovimientoRepository.js`
- Modify: `src/infrastructure/repositories/SequelizeGastoRepository.js`
- Modify: `src/infrastructure/repositories/SequelizeOrdenCompraRepository.js`

- [ ] **Step 1: Update SequelizeProductoRepository to support transactions**
Modify `guardar` method to accept and use `options.transaction`.
- [ ] **Step 2: Update SequelizeMovimientoRepository to support transactions**
Modify `guardar` method to accept and use `options.transaction`.
- [ ] **Step 3: Update SequelizeGastoRepository to support transactions**
Modify `guardar` method to accept and use `options.transaction`.
- [ ] **Step 4: Update SequelizeOrdenCompraRepository to support transactions**
Modify `guardar` method to accept and use `options.transaction`.
- [ ] **Step 5: Commit**
`git commit -m "infra: add transactional support to repositories"`

### Task 2: Refactor CambiarEstadoOrdenCompra

**Files:**
- Modify: `src/application/gastos/CambiarEstadoOrdenCompra.js`

- [ ] **Step 1: Remove direct module dependencies**
Remove `gastoRepo`, `productoRepo`, and `movimientoRepo` from the constructor.
- [ ] **Step 2: Emit ORDEN_COMPRA_RECIBIDA event**
Replace `#procesarRecepcion` call with `eventBus.publish('ORDEN_COMPRA_RECIBIDA', orden)`.
- [ ] **Step 3: Commit**
`git commit -m "feat: decouple CambiarEstadoOrdenCompra using EventBus"`

### Task 3: Inventory Subscribers

**Files:**
- Create: `src/infrastructure/events/InventorySubscribers.js`
- Modify: `src/interface/http/app.js`

- [ ] **Step 1: Create InventorySubscribers.js**
Implement `initializeInventorySubscribers` subscribing to `ORDEN_COMPRA_RECIBIDA`.
- [ ] **Step 2: Register subscriber in app.js**
Import and call `initializeInventorySubscribers()` in the app initialization section.
- [ ] **Step 3: Commit**
`git commit -m "feat: add InventorySubscribers for reactive stock updates"`

### Task 4: Expense & Project Subscribers

**Files:**
- Create: `src/infrastructure/events/ExpenseSubscribers.js`
- Create: `src/infrastructure/events/ProjectSubscribers.js`
- Modify: `src/interface/http/app.js`

- [ ] **Step 1: Create ExpenseSubscribers.js**
Implement `initializeExpenseSubscribers` subscribing to `ORDEN_COMPRA_RECIBIDA` to create automatic Gastos.
- [ ] **Step 2: Create ProjectSubscribers.js**
Implement `initializeProjectSubscribers` subscribing to `GASTO_REGISTRADO` to update project costs.
- [ ] **Step 3: Register subscribers in app.js**
Import and call initialization functions in `app.js`.
- [ ] **Step 4: Commit**
`git commit -m "feat: add Expense and Project subscribers"`

### Task 5: Validation & Atomicity Check

**Files:**
- Create: `tests/integration/event_driven_v2.test.js`

- [ ] **Step 1: Write integration test for OC Reception**
Verify that marking an OC as 'recibida' triggers event and creates Gasto + Stock Move.
- [ ] **Step 2: Write atomicity test**
Mock a failure in `MovimientoRepository` and verify `Producto` stock is rolled back.
- [ ] **Step 3: Commit**
`git commit -m "test: verify event-driven flow and atomicity"`
