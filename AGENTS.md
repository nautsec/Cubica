# Guía para Agentes de IA — Cúbica ERP

Este documento establece las convenciones críticas, la arquitectura del sistema y el catálogo de agentes especializados. Todo agente debe leer este archivo antes de realizar cualquier cambio para asegurar la coherencia técnica y el cumplimiento legal chileno.

## 🛠️ Stack Tecnológico
- **Runtime**: Node.js con ESM nativo (`"type": "module"` en `package.json`).
- **Backend**: Express.js.
- **ORM**: Sequelize + PostgreSQL.
- **Vistas**: EJS (Server-Side Rendering).
- **Estilos**: CSS3 con metodología BEM.
- **JS cliente**: Vanilla JavaScript (ESM6), sin bundlers.

## 🏗️ Arquitectura
El sistema sigue una **Arquitectura Hexagonal (Ports & Adapters) + MVC**. El flujo de dependencias es estrictamente unidireccional:
`Interface (Controllers/EJS) → Application (Use Cases) → Domain (Entities) ← Infrastructure (Repos/Sequelize)`.

## 🇨🇱 Estándar Tributario — SII Chile (Obligatorio)
Todo el sistema opera bajo la normativa del **Servicio de Impuestos Internos (SII)**. Es obligatorio el uso de la nomenclatura chilena.

| Concepto | Regla en Cúbica ERP |
| :--- | :--- |
| **Identificador Fiscal** | **RUT** (formato `XX.XXX.XXX-X`). Validar dígito verificador. |
| **Tasa IVA** | **19%** (`0.19`). Queda prohibido el uso de 16%. |
| **Moneda** | **CLP** (Peso Chileno). Tipo `INTEGER`, sin decimales en base de datos. |
| **Tipo de Persona** | `persona_natural` o `persona_juridica`. Prohibido "física" o "moral". |
| **División Territorial** | `Comuna`. Prohibido el uso de "Delegación" o "Colonia". |
| **Localización** | `es-CL` en todas las funciones de formateo de fecha y moneda. |

## 📏 Convenciones de Código Críticas
- **ESM6**: Usar siempre `import/export`. Es obligatorio incluir la extensión `.js` en imports locales.
- **Seguridad en Vistas**: Usar `<%= %>` para inyectar variables. Prohibido el uso de `<%- %>` con datos de usuario (riesgo XSS).
- **Manipulación del DOM**: Usar `.textContent` para datos. Queda prohibido el uso de `.innerHTML` con datos externos.
- **Persistencia**: Usar transacciones de Sequelize para cualquier operación que afecte múltiples tablas.
- **Aislamiento del Dominio**: La capa `src/domain/` no debe importar nada de `infrastructure/` ni de `interface/`.

## 🤖 Catálogo de Agentes Especializados

| Agente | Responsabilidad Principal |
| :--- | :--- |
| **@Facturación** | Gestión de DTEs (Facturas, Boletas, Notas de Crédito) e IVA 19%. |
| **@Contabilidad** | Libro Mayor, Plan de Cuentas SII, balances y activos fijos. |
| **@Gastos** | Compras, proveedores e importación de RCV desde el portal del SII. |
| **@Proyectos** | Seguimiento de tareas, control de presupuestos y costos reales. |
| **@RRHH** | Fichas de empleados, asistencia y liquidaciones bajo normativa DT. |
| **@Clientes** | CRM, gestión de oportunidades de venta y cotizaciones comerciales. |
| **@Administrador** | Datos de la empresa, roles de acceso y plantillas de documentos. |
| **@Integración** | Auditoría de coherencia modular y cumplimiento del estándar chileno. |
| **@Capacitador** | Explicación de flujos y arquitectura mediante diagramas ASCII. |

## 🚀 Flujo de Release
Para el cierre de versiones y despliegues, se debe invocar la skill **`@release-flow`**. Esta herramienta automatiza el análisis de cambios, actualiza el `CHANGELOG.md` siguiendo SemVer y gestiona la sincronización segura entre las ramas `development` y `main`.