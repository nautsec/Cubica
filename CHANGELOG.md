# Changelog

Todos los cambios notables de este proyecto se documentan aquí.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es/1.0.0/),
versionado según [SemVer](https://semver.org/lang/es/).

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

