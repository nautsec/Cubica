# Changelog

Todos los cambios notables de este proyecto se documentan aquí.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es/1.0.0/),
versionado según [SemVer](https://semver.org/lang/es/).

---

## [1.1.0] - 2026-04-16

### Added

#### Módulo Gastos
- CRUD de gastos/compras con IVA 19% (SII Chile)
- Importación de compras desde CSV exportado de www4.sii.cl
- Sincronización automática con Registro de Compras y Ventas (RCV) del SII vía SOAP
- Autenticación xmldsig en dos pasos (semilla → firma digital → token) con caché de 55 min
- Vinculación de gastos a proyectos y cuentas contables
- Agente `@Gastos ERP` para implementación del módulo
- Migración `000012` tabla `gastos`

#### Módulo Inventario
- CRUD de productos con código automático correlativo `PRD-000001`
- Control de stock: entradas, salidas y ajustes con transacción atómica Sequelize
- Historial completo de movimientos por producto
- Alerta visual de stock bajo configurable por `stockMinimo`
- Panel de métricas: total productos, productos bajo stock, valor total inventario
- Cálculo de margen bruto en tiempo real (vista de creación/edición)
- Migración `000013` tablas `productos` y `movimientos_stock`

#### Facturación — Ciclo de vida completo
- Acción "Marcar como Pagada": `POST /facturacion/:id/pagar`
- Acción "Anular": `POST /facturacion/:id/anular`
- Generación automática de asiento contable confirmado al pagar (partida doble: Caja / Ventas / IVA Débito)
- Vista de detalle con panel de acciones contextual según estado

#### Códigos correlativos automáticos
- Facturas: `FAC-000001`, Proyectos: `PRY-000001`, Productos: `PRD-000001`
- Empleados: `EMP-000001`, Asientos: `ASI-000001`
- Los códigos se generan en infraestructura — nunca se ingresan manualmente
- Migración `000014` agrega columnas `codigo`/`numero` a `empleados` y `asientos_contables`

#### Presupuesto financiero en Proyectos
- Panel financiero en detalle de proyecto: presupuesto, monto facturado, costo mano de obra, saldo, % ejecución
- Use cases `VincularFacturaAProyecto` y `CambiarEstadoProyecto`
- Migraciones `000010` y `000011` para `costo_real`, `empleado_id`, `costo_hora` en proyectos/tareas

#### Dashboard con datos reales
- Métricas en tiempo real desde BD: total clientes, facturas pendientes, proyectos activos, saldo en caja

#### Agentes y Skills
- Agente `@Capacitador ERP`: explica módulos con diagramas ASCII y ejemplos chilenos
- Skill `nodejs-frontend-audit-ssr` v2.0: metodología de 7 pasos con tabla de bugs, ejemplos de código y checklist completo

### Fixed
- Import roto `'../connection.js'` → `'../database/connection.js'` en `SequelizeProductoRepository`
- Handler `planCuentas` usaba `_req` bloqueando `req.query` → mensajes del seed nunca aparecían
- `cuentaContableId` en Gastos y Proyectos: input numérico libre reemplazado por `<select>` del plan de cuentas
- `reduce()` en `libro-mayor.ejs` movido al use case como `totalDebe`/`totalHaber`
- `.style.display` → atributo `hidden` y clases CSS en `lista.js` de clientes, proyectos y facturación
- 5 declaraciones `function` globales → `const` arrow functions en `rrhh/crear.js`, `plan-cuentas.js`, `crear-asiento.js`
- Asociaciones Sequelize faltantes: `ProyectoModel.belongsTo(CuentaContableModel)` y `GastoModel.belongsTo(CuentaContableModel)`
- `ObtenerCliente` importaba modelos Sequelize directamente — corregido para usar repositorios
- `facturasDisponibles` en vincular factura ahora filtra por `clienteId`

### Changed
- `.env.example` completo con todas las variables SII (`SII_RUT_EMISOR`, `SII_DV_EMISOR`, `SII_TOKEN`, `SII_PRODUCCION`, `SII_CERT_PATH`, `SII_CERT_PASS`, `SII_AMBIENTE`)
- Sidebar activado con enlace a `/inventario` (eliminado badge "Pronto")

---

## [1.0.0] - 2026-04-16

### Added

#### Módulo Facturación
- CRUD de facturas electrónicas con IVA 19% (SII Chile)
- Estados: `pendiente`, `pagado`, `vencido`, `anulado`
- Vinculación de facturas a clientes y proyectos
- Vista de lista con filtros y badges de estado
- Vista de detalle con resumen financiero (`es-CL`, CLP)
- Campos DTE: `tipoDte`, `folioDte`, `rutReceptor`, `dvReceptor`
- Consulta de estado DTE vía servicio SOAP `QueryEstDte.jws` del SII
- Panel estado DTE en vista detalle con badges por estado (`DOK`, `DNK`, `FAU`, `FAN`, etc.)
- Migración `000009` para campos DTE en tabla `facturas`

#### Módulo Contabilidad
- Plan de cuentas compatible SII Chile (seed automático)
- Libro diario (asientos contables con partida doble)
- Libro mayor por cuenta contable
- Balance de comprobación
- Validación débito = crédito en cada asiento

#### Módulo Clientes
- CRUD de clientes con RUT formato `XX.XXX.XXX-X`
- Tipo de persona: `persona_natural` / `persona_juridica`
- Historial de facturas por cliente
- Historial de proyectos por cliente
- Búsqueda y filtrado

#### Módulo Proyectos
- CRUD de proyectos con presupuesto y fecha estimada
- Gestión de tareas con horas estimadas
- Vinculación de facturas a proyectos
- Selector de cliente integrado

#### Módulo RRHH
- CRUD de empleados con RUT, cargo y departamento
- Gestión de contratos (indefinido, plazo fijo, honorarios)
- Liquidaciones de sueldo mensuales (sueldo base, AFP, isapre, descuentos)
- Control de vacaciones con días hábiles
- Registro de licencias médicas

#### Infraestructura
- Arquitectura hexagonal (Ports & Adapters) + MVC
- Node.js ESM6 nativo — sin bundlers
- Express.js + EJS SSR
- Sequelize + PostgreSQL con migraciones versionadas (`000001`–`000009`)
- CSS3 con Custom Properties y metodología BEM
- Sidebar de navegación con módulos activos

