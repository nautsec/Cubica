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
- **Seguridad en Vistas EJS**: 
  - ✅ Usar `<%= variable %>` para escapar HTML y prevenir XSS.
  - ✅ Usar `<%- include('partials/archivo') %>` para incluir templates estáticos (sin datos dinámicos).
  - ❌ **PROHIBIDO** `<%- variable %>` con datos de usuario o cualquier fuente externa no confiable.
- **Manipulación del DOM**: 
  - ✅ Usar `document.createElement()` y `.textContent` para construir elementos con datos dinámicos.
  - ❌ **PROHIBIDO** `.innerHTML` con interpolación de variables (incluso si parecen seguras).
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

## 🚀 Arquitectura Orientada a Eventos (v2.0)
El sistema utiliza un **EventBus** centralizado (`src/infrastructure/events/EventBus.js`) para desacoplar procesos de negocio de registros contables y notificaciones.

**Eventos Actuales:**
- `FACTURA_PAGADA`: Genera asiento de ingreso y ventas.
- `GASTO_REGISTRADO`: Genera asiento de gasto/costo e IVA crédito.
- `LIQUIDACION_PAGADA`: Genera asiento de egreso de remuneraciones.

## 📝 Deuda Técnica
- **Consolidación Bancaria**: Pendiente automatizar el matching de cartolas con eventos contables.
- **Validación DTE**: Mejorar la integración con validadores XML del SII.