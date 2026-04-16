# Guía para Agentes de IA — cubica

## Stack Tecnológico
- **Runtime**: Node.js con ESM nativo (`"type": "module"` en `package.json`)
- **Backend**: Express.js
- **ORM**: Sequelize + PostgreSQL
- **Vistas**: EJS (Server-Side Rendering)
- **Estilos**: CSS3 con Custom Properties y metodología BEM
- **JS cliente**: Vanilla JavaScript (ESM6), sin bundlers

## Arquitectura

Arquitectura Hexagonal (Ports & Adapters) + MVC. El flujo de dependencias es:

```
Interface (Controllers/EJS) → Application (Use Cases) → Domain (Entities) ← Infrastructure (Repos/Sequelize)
```

### Estructura de carpetas estándar

```
src/
├── domain/            # Entidades puras, Value Objects, contratos (interfaces)
├── application/       # Casos de uso — orquestan lógica sin conocer la DB
├── infrastructure/
│   ├── database/      # Modelos Sequelize y configuración de PostgreSQL
│   └── repositories/  # Implementan contratos del dominio con Sequelize
└── interface/
    ├── http/          # Rutas y Controladores de Express
    └── views/         # Plantillas EJS y partials
public/
├── css/               # base.css, layouts.css, components.css
└── js/                # Módulos ESM reutilizables y scripts por vista
```

## Convenciones Críticas

### ESM6
- Usar siempre `import/export`. **Nunca `require()`**.
- Incluir la extensión `.js` en todas las importaciones locales: `import { Foo } from './foo.js'`.

### EJS / Vistas
- **Sin lógica de negocio** en plantillas. Solo variables finales pasadas desde el controller.
- Usar `<%= %>` para variables dinámicas (escapa HTML). **Nunca `<%- %>`** con datos del usuario (XSS).
- Componentes repetidos (navbar, cards, modales) deben vivir en `views/partials/`.

### CSS
- Variables corporativas en `:root` (colores, tipografía, espaciado).
- Selectores BEM (`bloque__elemento--modificador`). Evitar IDs para estilos.
- Unidades relativas (`rem`, `%`) y Media Queries para mobile.

### JS cliente
- No variables globales. Usar `<script type="module">` o IIFE.
- Nunca `.innerHTML` con datos de usuario. Usar `.textContent` o sanitizar.
- Validar existencia del elemento antes de añadir event listeners: `element?.addEventListener(...)`.
- Scripts no críticos con atributo `defer` o `async`.

### Base de datos
- Usar transacciones Sequelize para operaciones que modifican múltiples tablas.
- La capa `domain/` no debe importar nada de `infrastructure/`.

## Estándar tributario — SII Chile

Todo el sistema opera bajo la normativa del **Servicio de Impuestos Internos (SII) de Chile**. Los siguientes puntos son obligatorios en cualquier módulo que toque datos fiscales, clientes o facturación.

### Identificación de contribuyentes
| Campo | Regla |
|---|---|
| **RUT** | Formato `XX.XXX.XXX-X` (máx. 12 caracteres). Dígito verificador numérico o `K`. Opcional para clientes extranjeros. |
| **Tipo de persona** | `persona_natural` (antes "física") \| `persona_juridica` (antes "moral"). Nunca usar terminología mexicana. |
| **Giro** | Actividad económica registrada en el SII. Campo `TEXT` nullable en la tabla `clientes`. |
| **Comuna** | División administrativa chilena (no "municipio" ni "delegación"). |

### IVA y montos
- **Tasa IVA**: `0.19` (19%). **Nunca `0.16`**.
- **Moneda**: Peso chileno **CLP**. Sin decimales (`minimumFractionDigits: 0`).
- **Locale**: `es-CL` en todas las llamadas a `toLocaleString()`, `toLocaleDateString()` y formatos de moneda.
- Ejemplo correcto: `n.toLocaleString('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 })`

### Documentos tributarios
| Documento | Abreviatura SII |
|---|---|
| Factura electrónica | **DTE** tipo 33 |
| Boleta electrónica | **DTE** tipo 39 |
| Nota de crédito | **DTE** tipo 61 |
| Nota de débito | **DTE** tipo 56 |

> Por ahora el sistema emite facturas internas. Cuando se integre el SII, los DTEs deben enviarse al servicio de facturación electrónica con firma digital (`xmldsig`).

### Fechas
- Usar formato `dd/mm/yyyy` en vistas (resultado de `toLocaleDateString('es-CL')`).
- Las fechas de vencimiento de facturas en Chile son típicamente a 30, 60 o 90 días.

### Nomenclatura obligatoria en código y vistas
| ❌ Incorrecto (México) | ✅ Correcto (Chile) |
|---|---|
| RFC | RUT |
| Persona Física | Persona Natural |
| Persona Moral | Persona Jurídica |
| Colonia / Delegación | Comuna |
| IVA 16% | IVA 19% |
| `es-MX` / `MXN` | `es-CL` / `CLP` |
| Dirección: "Calle, colonia, estado, CP" | Dirección: "Calle, número, ciudad" |

## Flujo de Release

Usar el skill [`@release-flow`](.github/release-flow/SKILL.md) cuando el usuario diga "release" o "despliegue". Sigue SemVer y Conventional Commits.

## Skills disponibles

| Skill | Cuándo usarlo |
|---|---|
| [`@nodejs-expert-code-review`](.github/nodejs-expert-code-review/SKILL.md) | Auditoría de código backend (Express, Sequelize, Hexagonal) |
| [`@nodejs-frontend-audit-ssr`](.github/nodejs-frontend-audit-ssr/SKILL.md) | Auditoría de vistas EJS, CSS y JS cliente |
| [`@release-flow`](.github/release-flow/SKILL.md) | Gestión de versiones, CHANGELOG y merge a main |
| [`@db-migration`](.github/skills/db-migration/SKILL.md) | Crear, aplicar y revertir migraciones Sequelize (tablas, columnas, índices) |

## Agentes personalizados

| Agente | Cuándo usarlo |
|---|---|
| [`@Contabilidad ERP`](.github/agents/contabilidad.agent.md) | Diseñar e implementar el módulo de contabilidad (plan de cuentas, asientos, balance) |
| [`@Proyectos ERP`](.github/agents/proyectos.agent.md) | Diseñar e implementar el módulo de proyectos (CRUD, tareas, presupuesto, integración con facturación y contabilidad) |
| [`@Clientes ERP`](.github/agents/clientes.agent.md) | Diseñar e implementar el módulo de clientes (CRUD, historial de facturas/proyectos por cliente, integración con facturación y proyectos) |
| [`@Integración ERP`](.github/agents/integracion.agent.md) | Auditar y corregir inconsistencias entre módulos: referencias cruzadas, estándar SII Chile, contratos de dominio |
| [`@RRHH ERP`](.github/agents/rrhh.agent.md) | Diseñar e implementar el módulo de RRHH (empleados, contratos, nómina, licencias, vacaciones, liquidación de sueldo) |
| [`@Facturación ERP`](.github/agents/facturacion.agent.md) | Diseñar e implementar el módulo de facturación (facturas, estados, IVA SII Chile, vinculación con clientes y proyectos) |
| [`@Gastos ERP`](.github/agents/gastos.agent.md) | Diseñar e implementar el módulo de gastos/compras (importación RCV SII, CSV, autenticación xmldsig, categorías, vinculación con proyectos y contabilidad) |
| [`@Capacitador ERP`](.github/agents/capacitador.agent.md) | Explicar cómo funcionan los módulos del ERP con diagramas ASCII, flujos paso a paso y ejemplos concretos con datos chilenos (RUT, CLP, SII) |
