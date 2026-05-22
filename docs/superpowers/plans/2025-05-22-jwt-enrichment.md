# JWT Enrichment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enrich the JWT payload with `esSuperAdmin` and `permisos` during the login process.

**Architecture:** 
- Update the Domain Entity `Usuario` to hold new properties.
- Modify `SequelizeUsuarioRepository` to fetch roles and permissions from the database and populate the entity.
- Update the `Login` use case to include these properties in the signed JWT token.

**Tech Stack:** Node.js, Sequelize, JWT, bcrypt.

---

### Task 1: Update Domain Entity

**Files:**
- Modify: `src/domain/auth/Usuario.js`

- [ ] **Step 1: Update Usuario constructor and properties**

```javascript
export class Usuario {
  constructor({ id, nombre, email, passwordHash, rol, activo, ultimoAcceso, creadoEn, esSuperAdmin, permisosRbac }) {
    this.id = id ?? null;
    this.nombre = nombre;
    this.email = email?.toLowerCase().trim();
    this.passwordHash = passwordHash;
    this.rol = rol ?? 'operaciones';
    this.activo = activo ?? true;
    this.ultimoAcceso = ultimoAcceso ?? null;
    this.creadoEn = creadoEn ?? new Date();
    this.esSuperAdmin = esSuperAdmin ?? false;
    this.permisosRbac = permisosRbac ?? [];
  }
  // ... rest of the class
```

- [ ] **Step 2: Commit**

```bash
git add src/domain/auth/Usuario.js
git commit -m "domain: add esSuperAdmin and permisosRbac to Usuario entity"
```

### Task 2: Modify SequelizeUsuarioRepository

**Files:**
- Modify: `src/infrastructure/repositories/SequelizeUsuarioRepository.js`

- [ ] **Step 1: Update imports and #toEntity**

Include `esSuperAdmin` and `permisosRbac` in `toEntity`.

- [ ] **Step 2: Update buscarPorEmail to include roles and permissions**

Implement the logic to flatten permissions from roles.

- [ ] **Step 3: Commit**

```bash
git add src/infrastructure/repositories/SequelizeUsuarioRepository.js
git commit -m "infra: populate roles and permissions in SequelizeUsuarioRepository"
```

### Task 3: Update Login Use Case

**Files:**
- Modify: `src/application/auth/Login.js`

- [ ] **Step 1: Enrich JWT payload**

Update `jwt.sign` and the returned object.

- [ ] **Step 2: Commit**

```bash
git add src/application/auth/Login.js
git commit -m "app: include esSuperAdmin and permisos in JWT payload"
```

### Task 4: Verification Test

**Files:**
- Create: `tests/unit/LoginEnrichment.test.js`

- [ ] **Step 1: Write and run verification test**

Mock the repository to return a user with permissions and verify the JWT contains them.

- [ ] **Step 2: Commit**

```bash
git add tests/unit/LoginEnrichment.test.js
git commit -m "test: verify enriched JWT payload"
```
