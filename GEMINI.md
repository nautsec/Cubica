# Cúbica ERP - Project Documentation

## Project Overview
**Current Version**: 2.7.0
Cúbica ERP is a comprehensive management system tailored for the Chilean market, focusing on fiscal compliance (SII), resource management, and automated accounting.

## Core Mandates & Architecture

### Architectural Pattern
- **Session Management**: At the start of every session, the repository MUST be updated to the latest upstream version (e.g., `git pull`).
- **Hexagonal Architecture**: Strictly separated into layers:
  - **Infrastructure**: Database models, repositories, external services, and event subscribers.
  - **Application**: Use cases and business logic orchestration.
  - **Domain**: Entities, value objects, and core business rules.
- **Event-Driven Integration**: Cross-module consistency is maintained via an `EventBus`. Modules must not directly call each other's repositories for state changes; they should emit and subscribe to events.

### Technical Constraints
- **Module System**: Strict ESM6 usage. No `require()` calls allowed.
- **Monetary Representation**: 
  - All currency (CLP) values MUST be handled as **integers** (BIGINT/INTEGER in DB) to avoid floating-point errors.
  - Frontend display must use the `formatCurrency` helper.
- **Tax Rules**: 
  - Fixed VAT (IVA) rate of **19% (0.19)**.
  - Centralized in `src/domain/shared/Constantes.js` as `TASA_IVA`.
- **Identity (RUT)**: 
  - All Chilean RUTs must be normalized (no points, with dash, uppercase K) and validated using `src/domain/shared/validarRut.js`.
- **Frontend Standards**:
  - **BEM Methodology** for CSS naming.
  - **EJS Templates** using global formatting helpers injected in `app.js`.
  - **Security**: No `.innerHTML` in client-side scripts. Use `.textContent` to prevent XSS.

## Key Modules
- **Accounting (Contabilidad)**: Automated journal entries (asientos) triggered by DTE events (Facturas, Gastos, Boletas). Supports double-entry ledger and financial reporting.
- **DTE Management**: Handles Facturación Electrónica and Gastos (Purchase Orders/Invoices) with Chilean tax logic.
- **Inventory**: Real-time stock tracking with atomic movements and event-driven updates.
- **Projects**: Cost calculation based on real-time expense and labor data.
- **RRHH**: Payroll management integrated with accounting (prevención and liquidaciones).
- **Document Management (Documentos)**: Persists an immutable HTML "snapshot" of every issued document (Invoices, Boletas, Payroll) for legal and audit purposes.
- **Integrations API**: Public v1 API with granular RBAC permissions for third-party system synchronization (e.g., biometric clocks, e-commerce).

## UI/UX Standards
- **BEM Methodology** for CSS naming.
- **EJS Templates** using global formatting helpers injected in `app.js`.
- **Security**: No `.innerHTML` in client-side scripts. Use `.textContent` to prevent XSS.
- **List View Pattern**: 
  - Standardized `.table-card__toolbar` using flexbox.
  - Search/Filters expand to fill space.
  - Action buttons and record counts are grouped in `.toolbar__actions` and aligned to the right.

---
*Note: This file is a living document. Gemini CLI will update this information as the project evolves and at the conclusion of significant milestones or sessions.*
