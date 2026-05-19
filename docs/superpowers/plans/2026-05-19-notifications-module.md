# Notifications Module Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement an internal notification system triggered by ERP events (Low Stock, Invoice Paid, OC Received) with a visual bell indicator in the topbar.

**Architecture:** Database persistence for alerts. Event-driven subscribers. Global middleware for SSR state.

**Tech Stack:** Node.js, Sequelize, EJS, CSS.

---

### Task 1: Database & Domain Infrastructure

**Files:**
- Create: `src/infrastructure/database/migrations/20260519_000055_crear-tabla-notificaciones.js`
- Create: `src/domain/admin/Notificacion.js`
- Create: `src/infrastructure/database/models/NotificacionModel.js`
- Create: `src/infrastructure/repositories/SequelizeNotificacionRepository.js`

- [ ] **Step 1: Create migration**
Define `notificaciones` table with `titulo`, `mensaje`, `tipo`, `leida`, `vinculo`, `usuario_id`.
- [ ] **Step 2: Implement Domain Entity**
Create `Notificacion` class.
- [ ] **Step 3: Implement Sequelize Model**
Define model with timestamps and proper mappings.
- [ ] **Step 4: Implement Repository**
Methods: `guardar`, `listarRecientes(usuarioId)`, `marcarComoLeida(id)`, `contarNoLeidas(usuarioId)`.
- [ ] **Step 5: Run migration**
`npm run migrate`
- [ ] **Step 6: Commit**
`git commit -m "infra: add notification database and repository support"`

### Task 2: Notification Subscribers

**Files:**
- Create: `src/infrastructure/events/NotificationSubscribers.js`
- Modify: `src/interface/http/app.js`

- [ ] **Step 1: Implement NotificationSubscribers.js**
Subscribe to `FACTURA_PAGADA`, `ORDEN_COMPRA_RECIBIDA`, and `PRODUCTO_STOCK_ACTUALIZADO`. Create a `Notificacion` record for each event.
- [ ] **Step 2: Register in app.js**
Import and call `initializeNotificationSubscribers()`.
- [ ] **Step 3: Commit**
`git commit -m "feat: add NotificationSubscribers to capture system events"`

### Task 3: Global Middleware & UI State

**Files:**
- Modify: `src/interface/http/app.js`

- [ ] **Step 1: Add notifications middleware**
Implement middleware that fetches the last 5 unread notifications and the total count for the logged-in user. Store in `res.locals.notificacionesState`.
- [ ] **Step 2: Commit**
`git commit -m "feat: add global notifications middleware for SSR"`

### Task 4: UI Integration (Bell & Dropdown)

**Files:**
- Modify: `src/interface/views/partials/topbar.ejs`
- Modify: `public/css/layouts.css`

- [ ] **Step 1: Update CSS**
Add `.topbar__notifications`, `.notifications-dropdown`, and item styles (BEM).
- [ ] **Step 2: Update topbar.ejs**
Replace the reserved comment with the bell button and the dropdown panel. Use `res.locals.notificacionesState` to render items.
- [ ] **Step 3: Add JS toggle logic**
Update the existing topbar script to handle the notifications dropdown.
- [ ] **Step 4: Commit**
`git commit -m "ui: implement notification bell and dropdown in topbar"`

### Task 5: Mark as Read & Final Validation

**Files:**
- Modify: `src/interface/http/app.js` (add route)
- Create: `tests/integration/notifications.test.js`

- [ ] **Step 1: Add 'Mark as Read' route**
Add `POST /notificaciones/:id/leer` endpoint.
- [ ] **Step 2: Write integration test**
Emit an event, verify a notification is created, and verify it appears in the list.
- [ ] **Step 3: Commit**
`git commit -m "feat: add mark-as-read functionality and verify notifications"`
