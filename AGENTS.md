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

## 📂 Archivos de Agentes Especializados

Antes de modificar código, Codex debe leer el agente correspondiente desde `.github/agents/`.

| Agente | Archivo |
| :--- | :--- |
| @Orquestador | `.github/agents/orquestador.agent.md` |
| @Facturación | `.github/agents/facturacion.agent.md` |
| @Contabilidad | `.github/agents/contabilidad.agent.md` |
| @Gastos | `.github/agents/gastos.agent.md` |
| @Proyectos | `.github/agents/proyectos.agent.md` |
| @RRHH | `.github/agents/rrhh.agent.md` |
| @Clientes | `.github/agents/clientes.agent.md` |
| @Administrador | `.github/agents/administrador.agent.md` |
| @Integración | `.github/agents/integracion.agent.md` |
| @Capacitador | `.github/agents/capacitador.agent.md` |
| @Frontend | `.github/agents/frontend-audit.agent.md` |

## 🧠 Protocolo para Codex

Para cada tarea:

1. Leer primero este `AGENTS.md`.
2. Leer `.github/agents/orquestador.agent.md`.
3. Identificar módulos afectados.
4. Leer el `.agent.md` del módulo correspondiente.
5. Si la tarea cruza módulos, leer también `.github/agents/integracion.agent.md`.
6. Si hay cambios en EJS, CSS o JS cliente, leer `.github/agents/frontend-audit.agent.md`.
7. Antes de finalizar, validar:
   - IVA 19%.
   - CLP sin decimales.
   - RUT chileno.
   - imports ESM6 con `.js`.
   - dominio sin imports de infraestructura/interfaz.
   - sin `.innerHTML`.
   - sin `<%- variable %>` con datos dinámicos.

## 🚀 Flujo de Release
Para el cierre de versiones y despliegues, se debe invocar la skill **`@release-flow`**. Esta herramienta automatiza el análisis de cambios, actualiza el `CHANGELOG.md` siguiendo SemVer y gestiona la sincronización segura entre las ramas `development` y `main`.

## 🚀 Arquitectura Orientada a Eventos (v2.0)
El sistema utiliza un **EventBus** centralizado (`src/infrastructure/events/EventBus.js`) para desacoplar procesos de negocio de registros contables y notificaciones.

**Eventos Actuales:**
- `FACTURA_PAGADA`: Genera asiento de ingreso y ventas.
- `GASTO_REGISTRADO`: Genera asiento de gasto/costo e IVA crédito.
- `LIQUIDACION_PAGADA`: Genera asiento de egreso de remuneraciones.

<<<<<<< HEAD
El caso de uso `CambiarEstadoFactura` importa directamente `CrearAsiento` del módulo de Contabilidad para registrar automáticamente el asiento contable cuando una factura se marca como pagada.

**Impacto actual:**
- ✅ Funcional y fácil de entender
- ⚠️ Requiere mockear 3 repositorios para testing
- ⚠️ Reduce modularidad entre módulos

**Mejora propuesta (v2.0):** Implementar **Event-Driven Architecture**
```javascript
// En CambiarEstadoFactura.ejecutar()
await this.facturaRepo.guardar(factura);
if (accion === 'pagar') {
  await this.eventBus.publish(new FacturaPagadaEvent(factura));
}

// En módulo Contabilidad
eventBus.subscribe('FacturaPagada', async (event) => {
  await crearAsientoAutomatico.ejecutar(event.factura);
});
```

**Beneficios:** Desacoplamiento completo, testing independiente, mejor escalabilidad.

---

### Atomicidad Parcial: Inventario → RegistrarMovimiento
**Ubicación:** `src/application/inventario/RegistrarMovimiento.js`  
**Estado:** Aceptable para v1.x, mejorar en v2.0  

`productoRepo.guardar()` y `movimientoRepo.guardar()` son llamadas secuenciales sin transacción compartida. Si la segunda falla, el stock queda actualizado sin registro de movimiento.

**Mejora propuesta (v2.0):** Implementar patrón **Unit of Work** o pasar `sequelize.transaction` como contexto a los repositorios.
=======
## 📝 Deuda Técnica
- **Consolidación Bancaria**: Pendiente automatizar el matching de cartolas con eventos contables.
- **Validación DTE**: Mejorar la integración con validadores XML del SII.
>>>>>>> rescate-arquitectura
