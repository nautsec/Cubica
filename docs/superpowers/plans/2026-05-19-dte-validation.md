# DTE Validation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a centralized DTE validation service to ensure compliance with SII Chile standards for Invoices and Receipts.

**Architecture:** New infrastructure service `DteValidator`. Custom exception `DteValidationError`. Integration into Application layer use cases.

**Tech Stack:** Node.js (ESM), domain-driven validation.

---

### Task 1: DteValidationError & DteValidator Service

**Files:**
- Create: `src/domain/facturacion/errors/DteValidationError.js`
- Create: `src/infrastructure/services/DteValidator.js`
- Modify: `src/domain/admin/Empresa.js` (to expose RUT validation if needed)

- [ ] **Step 1: Create custom error class**
Implement `DteValidationError` that accepts an array of error messages.
- [ ] **Step 2: Implement DteValidator service**
Implement static methods to validate RUT (using `Empresa.validarRut`), calculate totals, check for zero decimals, and verify mandatory SII fields (Giro, Address).
- [ ] **Step 3: Commit**
`git commit -m "infra: implement DteValidator service and custom error"`

### Task 2: Integrate Validation in Billing

**Files:**
- Modify: `src/application/facturacion/CrearFactura.js`
- Modify: `src/interface/http/facturacion/FacturacionController.js`

- [ ] **Step 1: Add validation to CrearFactura**
Call `DteValidator.validar(factura)` before saving. Handle the `DteValidationError`.
- [ ] **Step 2: Update Controller to handle validation errors**
Capture `DteValidationError` in `crear` handler and return a 400 response with the error list to the UI.
- [ ] **Step 3: Commit**
`git commit -m "feat: integrate DTE validation in Create Invoice flow"`

### Task 3: Integrate Validation in Boletas

**Files:**
- Modify: `src/application/boletas/CrearBoleta.js`
- Modify: `src/interface/http/boletas/BoletasController.js`

- [ ] **Step 1: Add validation to CrearBoleta**
Call `DteValidator.validar(boleta)` before saving.
- [ ] **Step 2: Update Controller to handle validation errors**
Ensure the UI receives the specific DTE validation errors.
- [ ] **Step 3: Commit**
`git commit -m "feat: integrate DTE validation in Create Boleta flow"`

### Task 4: Unit Testing for Validation Rules

**Files:**
- Create: `tests/unit/DteValidator.test.js`

- [ ] **Step 1: Create unit tests**
Test scenarios: Invalid RUT, Total mismatch (Net + IVA != Total), Missing Giro, Negative amounts, Decimal amounts.
- [ ] **Step 2: Run tests**
`node tests/unit/DteValidator.test.js`
- [ ] **Step 3: Commit**
`git commit -m "test: verify DTE validation rules"`
