# Cúbica ERP

Sistema ERP modular orientado a la gestión empresarial, adaptado a la normativa tributaria del **Servicio de Impuestos Internos (SII)** y regulaciones laborales de la **Dirección del Trabajo (DT)** de Chile.

---

## 🛠️ Stack Tecnológico

- **Runtime**: Node.js >= 20 con ESM nativo (`"type": "module"`).
- **Backend**: Express.js.
- **Base de Datos**: PostgreSQL con Sequelize ORM.
- **Vistas**: Server-Side Rendering con EJS.
- **Frontend**: Vanilla JavaScript (ESM6) y CSS3 (Metodología BEM).
- **Contenedores**: Docker (Multi-stage `node:20-alpine`).
- **CI/CD**: GitLab CI con Docker Socket (`/var/run/docker.sock`).

---

## 🏗️ Arquitectura Hexagonal (Ports & Adapters)

El sistema implementa una arquitectura hexagonal con dominio puro aislado (sin dependencias externas):

```
src/
├── domain/                  # Lógica de Negocio y Entidades Puras (Zero dependencias)
│   ├── admin/
│   ├── auth/
│   ├── banco/
│   ├── boletas/
│   ├── clientes/
│   ├── contabilidad/
│   ├── facturacion/
│   ├── gastos/
│   ├── inventario/
│   ├── proyectos/
│   ├── rrhh/
│   └── shared/              # Constantes (IVA 19%, CLP) y algoritmo validarRut (módulo 11)
├── application/             # Casos de Uso (Orquestación de negocio)
├── infrastructure/          # Adaptadores Técnicos y Persistencia
│   ├── database/            # Conexión Sequelize, Modelos y Migraciones
│   ├── events/              # EventBus local y suscriptores entre módulos
│   ├── logging/             # Logger estructurado JSON
│   ├── plugins/             # Plugins externos (ej. Facto / Koywe DTE)
│   ├── repositories/        # Implementaciones Sequelize de los puertos del dominio
│   └── services/            # Generación de PDF, firma XML y hashing
└── interface/               # Controladores HTTP, Rutas y Vistas EJS
    ├── http/
    └── views/
```

---

## 🇨🇱 Estándares SII y Legislación Chilena

- **Identificador Fiscal**: RUT chileno estandarizado (`XX.XXX.XXX-X`) validado mediante algoritmo módulo 11.
- **Tasa IVA**: 19% (`0.19`) centralizado en `src/domain/shared/Constantes.js`. Prohibido el uso de 16%.
- **Moneda**: Peso Chileno (CLP) sin decimales en base de datos (`INTEGER` / `BIGINT`).
- **Personas**: Tipificación estricta en `persona_natural` y `persona_juridica`.
- **Territorio**: Nomenclatura comunal (`Comuna`), sin uso de delegación/colonia.

---

## 🚀 Inicio Rápido

### 1. Requisitos Previos
- Node.js >= 20.x
- PostgreSQL >= 15

### 2. Instalación de dependencias
```bash
npm install
```

### 3. Configuración de Variables de Entorno
Crear archivo `.env` basado en `.env.example`:
```env
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=cubica_erp
DB_USER=postgres
DB_PASSWORD=secret
JWT_SECRET=tu_jwt_secret_super_seguro
```

### 4. Migraciones de Base de Datos
```bash
npm run migrate
```

### 5. Ejecutar la Aplicación
```bash
# Modo desarrollo con auto-reload
npm run dev

# Modo producción
npm start
```

### 6. Ejecutar Pruebas
```bash
# Pruebas unitarias de dominio y casos de uso
npm run test:unit

# Suite completa
npm test
```

---

## 🔒 Seguridad
- **Vistas EJS**: Escapado automático obligatorio `<%= %>`. Prohibido `<%- %>` con datos de usuario.
- **Manipulación DOM**: Prohibido `.innerHTML` con datos interpolados. Uso exclusivo de `document.createElement()` y `.textContent`.
- **Cookies**: Tokens JWT con flags `httpOnly: true`, `sameSite: 'strict'` y `secure` en producción.
- **Manejo de Errores**: Middleware centralizado en `src/interface/http/middlewares/errorHandler.js` con mapeo de excepciones de dominio a códigos HTTP (400, 401, 403, 404, 422, 500).
