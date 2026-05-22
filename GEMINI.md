# Cúbica ERP - Project Documentation

## Project Overview
**Current Version**: 3.0.0
Cúbica ERP is a comprehensive management system tailored for the Chilean market, focusing on fiscal compliance (SII), resource management, and automated accounting.

## Core Mandates & Architecture

### Architectural Pattern
- **Session Management**: At the start of every session, the repository MUST be updated to the latest upstream version (e.g., `git pull`).
- **Hexagonal Architecture**: Strictly separated into layers:
  - **Infrastructure**: Database models, repositories, external services, and event subscribers.
  - **Application**: Use cases and business logic orchestration.
  - **Domain**: Entities, value objects, and core business rules.
- **Event-Driven Integration**: Cross-module consistency is maintained via an `EventBus`. Modules must not directly call each other's repositories for state changes; they should emit and subscribe to events.

### Security & Authorization (RBAC)
- **Dynamic RBAC**: Fully dynamic system with `Roles`, `Permisos`, and `UsuarioRoles`.
- **Granular Permissions**: Access is controlled via `modulo:accion` codes (e.g., `ventas:emitir-dte`).
- **Authorization Flow**: 
  - Permissions are flattened and injected into the **JWT payload** at login for high performance.
  - Middleware `requirePermission('codigo')` validates access without database queries during navigation.
- **Super Admin**: A specialized flag `es_super_admin` in the `Usuario` model provides emergency full access bypass.

### Technical Constraints
- **Module System**: Strict ESM6 usage. No `require()` calls allowed.
- **Monetary Representation**: 
  - All currency (CLP) values handled as **integers** (BIGINT/INTEGER) in DB.
  - Helpers: Use `formatCurrency(valor)` for display.
- **Date Handling**: Use the global `formatDate(fecha)` helper for consistent `DD-MM-YYYY` rendering.
- **Tax Rules**: Fixed VAT (IVA) rate of **19% (0.19)**, centralized in `src/domain/shared/Constantes.js`.
- **Identity (RUT)**: Chilean RUTs must be normalized and validated using `src/domain/shared/validarRut.js`.

## Key Modules
- **Accounting (Contabilidad)**: Automated journal entries triggered by DTE events. Features high-impact dashboards and standardized period filtering (Month/Year).
- **Facturación & Boletas**: Managed via **Facto (Koywe) v1 API**. Supports DTE emission (Factura, Boleta, NC) and RCV synchronization.
- **Purchases (Gastos)**: Automatic synchronization of received documents from SII. Advanced reporting on IVA and net spending.
- **Inventory**: Real-time stock tracking with critical level alerts. Supports **Guías de Despacho (DTE 52)** emission linked to warehouse movements.
- **Universal Export System**: One-click export to professional **Excel (Carbone.io)** and **PDF (Puppeteer)** across all list views and financial reports.
- **RRHH**: Payroll management with automatic accounting integration and standardized attendance tracking.
- **Document Management**: Immutable HTML/PDF snapshots of all issued documents for legal audit.

## UI/UX Standards
- **BEM Methodology**: Strict block--modifier naming for CSS.
- **Unified Navigation**: 
  - **Collapsible Sidebar**: Grouped modules in accordions (Ventas, Compras, RRHH, etc.).
  - **Minimal Topbar**: Focused on Breadcrumbs and page context.
- **CubicaUI**: Custom async notification system (`CubicaUI.confirm`, `.alert`, `.toast`) replacing native browser dialogs.
- **Metric Cards**: Standard dashboard grid for real-time financial and operational oversight at the top of list views.
- **Security**: No `.innerHTML` in client-side scripts. Use `.textContent`.

---
*Note: This file is a living document. Gemini CLI will update this information as the project evolves and at the conclusion of significant milestones or sessions.*
