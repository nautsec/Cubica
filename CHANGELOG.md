# Changelog

Todos los cambios notables de este proyecto se documentan aquí.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es/1.0.0/),
versionado según [SemVer](https://semver.org/lang/es/).

---

## [1.4.0] - 2026-04-17

### Added

#### Módulo Boletas Electrónicas (DTE tipo 39 — SII Chile)
- Nuevo módulo `/boletas` para emitir y gestionar boletas electrónicas bajo la normativa del SII
- Entidad de dominio `Boleta` con cálculo de IVA extraído (precio bruto → neto + IVA 19/119)
- Contrato `IBoletaRepository` y adaptador `SequelizeBoletaRepository` (reutiliza tabla `facturas` con `tipo_dte = 39`)
- Casos de uso: `CrearBoleta`, `ListarBoletas`, `ObtenerBoleta`, `AnularBoleta`
- Receptor opcional: si no se selecciona cliente, se registra como **Consumidor Final** (cumple norma SII)
- Estado inicial de boleta: `pagado` (cobro al contado); único cambio de estado permitido: `anulado`
- Vistas EJS: `lista.ejs`, `crear.ejs`, `detalle.ejs` (sección Ventas, mismo diseño que facturas)
- JavaScript cliente: `crear.js` (recalcula neto e IVA extraído en tiempo real), `lista.js` (búsqueda y ordenamiento)
- Migración `000042`: `cliente_id` nullable en tabla `facturas` para soportar boletas sin receptor identificado
- Migración `000043`: inserta claves `boleta_prefijo` (`B`) y `boleta_siguiente_numero` (`1`) en tabla `configuracion`
- Enlace **Boletas** en sidebar bajo sección Ventas

### Changed

- **Detalle de factura:** muestra tarjeta completa del cliente (razón social con enlace, RUT, giro, tipo persona, email, teléfono, dirección + comuna + región, contacto) en lugar de solo el nombre e ID
- `FacturacionController.detalle`: carga el objeto `Cliente` completo vía `clienteRepo.buscarPorId()` y lo pasa a la vista; retrocede graciosamente si el cliente fue eliminado
- `FacturaModel`: `clienteId` marcado `allowNull: true` para coherencia con migración `000042`
- `sidebar.ejs`: variable `enFacturacion` excluye títulos con "Boleta" para evitar activar ambos links simultáneamente

### Fixed

- Vista `admin/plantillas/editar.ejs`: eliminado bloque duplicado del formulario que aparecía fuera del `</html>` causando que el contenido se renderizara flotante sobre la página

---

## [1.3.0] - 2026-04-17

### Added

#### Módulo Banco / Tesorería
- Nuevo módulo `/banco` para importación y cuadre de cartola bancaria BCI
- Importador CSV de cartola BCI: detecta columna "N° Operación" automáticamente, desglosa cargos y abonos, evita duplicados por fecha+descripción+monto
- Vista de movimientos con resumen de abonos, cargos y flujo neto, filtros por período/tipo/estado
- Conciliación de movimientos: abonos → vinculan a factura emitida (cobro); cargos → vinculan a gasto registrado (pago)
- Desconciliación reversible en cualquier momento
- Migración `000041` tabla `movimientos_bancarios` con índices en fecha, período y estado
- Enlace **Banco** en sidebar bajo sección Finanzas

#### Módulo CRM (Clientes)
- Gestión de oportunidades de venta con etapas (pipeline)
- Cotizaciones con líneas de detalle, conversión directa a factura
- Migración `000029` (oportunidades), `000030` (cotizaciones), `000031` (líneas cotización)

#### Módulo Contabilidad
- Activos Fijos: registro, depreciación lineal y detalle por activo
- Migraciones `000021` (activos fijos), `000022` (depreciaciones)
- Ampliación tabla cuentas (`000026`), tipos de asiento (`000027`)

#### Módulo Gastos / Compras
- Proveedores: CRUD completo con validación RUT SII
- Órdenes de Compra: creación, líneas, cambio de estado
- Migración `000032` (proveedores), `000033` (proveedor_id en gastos), `000034` (órdenes compra), `000035` (líneas)

#### Módulo RRHH
- Asistencia: registro de entradas/salidas por empleado
- Liquidaciones de sueldo con cálculo previsional (AFP/Salud) bajo normativa DT Chile
- Ampliación tabla empleados previsional (`000036`), migración asistencia (`000037`), liquidaciones (`000038`)

#### Administración
- Configuración de empresa: RUT, razón social, giro, logo, dirección
- Parámetros de sistema (ConfiguracionModel)
- Plantillas de documentos para impresión (PlantillaDocumentoModel)
- Migraciones `000017`–`000025`

### Removed

- **Integración SimpleFactura eliminada**: `SimpleFacturaService.js`, `EmitirDte.js`, `ObtenerPdfDte.js`, `ConsultarEstadoDte.js`, panel "Emisión DTE" en detalle de factura
- **Integración SII directo eliminada**: `SiiAuthService.js`, `SiiDteService.js`, `SiiRcvService.js`, `ImportarComprasRcv.js`, `ImportarComprasSf.js`
- Rutas eliminadas: `POST /facturacion/:id/emitir-dte`, `GET /facturacion/:id/pdf`, `GET/POST /gastos/sincronizar`, `GET/POST /gastos/sincronizar-sf`
- Vistas eliminadas: `gastos/sincronizar.ejs`, `gastos/sincronizar-sf.ejs`
- Se conserva únicamente la importación CSV del SII (`/gastos/importar`)

### Fixed

- Sidebar: eliminado `const const` duplicado que causaba `SyntaxError: Unexpected token 'const'` en EJS al cargar el dashboard
- Lista de gastos: eliminado link muerto "Sincronizar SII" que apuntaba a ruta removida

---

## [1.2.1] - 2026-04-16

### Fixed

- Vista `facturacion/detalle.ejs`: corregido `SyntaxError: Unexpected token 'catch'` causado por dos problemas combinados:
  - Operadores modernos `??` (nullish coalescing) y `?.` (optional chaining) incompatibles con la versión de Node.js en producción, reemplazados por equivalentes ES5
  - Bloque `<% if (['administracion','contador']...) %>` sin cerrar (`<% } %>` faltante) que generaba JS malformado en el template compilado

---

## [1.2.0] - 2026-04-16

### Added

#### Autenticación y Control de Acceso
- Sistema de autenticación JWT + bcrypt (12 rounds) con cookie `HttpOnly; SameSite=strict; secure`
- Tabla `usuarios` (migración `000015`) con campos: nombre, email, passwordHash, rol, activo, ultimoAcceso
- 5 roles de negocio: `administracion`, `contador`, `comercial`, `bodega`, `operaciones`
- Migración `000016` para actualizar roles existentes desde esquema anterior
- Middleware `requireAuth` (verifica JWT desde cookie) y `requireRol(...roles)` (retorna 403 si no autorizado)
- Módulo completo de autenticación hexagonal: dominio `Usuario`, `IUsuarioRepository`, caso de uso `Login`, `CrearUsuario`, repositorio `SequelizeUsuarioRepository`
- Vista `auth/login.ejs` standalone (sin layout), toggle de contraseña, CSS BEM `auth.css`
- Vista `403.ejs` con mensaje de acceso denegado
- Módulo de gestión de usuarios: listado con roles, estado activo/inactivo (solo rol `administracion`)
- Topbar actualizada con nombre del usuario y botón de cerrar sesión
- Sidebar con enlace a Usuarios (solo rol `administracion`)
- Cabeceras de seguridad HTTP en `app.js`: X-Content-Type-Options, X-Frame-Options, X-XSS-Protection, Referrer-Policy, Permissions-Policy, HSTS (solo producción)

#### Preparación para Producción (VPS Debian 13 + PM2 + Nginx)
- `ecosystem.config.cjs`: configuración PM2 en cluster mode (`instances: max`), restart en 512 MB, logs en `./logs/`, graceful shutdown
- `nginx.conf`: proxy inverso con keepalive, rate limiting global (`30r/s`) y anti-brute-force en `/login` (`5r/m`), caché de activos estáticos (CSS/JS/img) con `expires 7d`, bloqueo de archivos sensibles (`.env`, `.git`), soporte SSL/Let's Encrypt comentado, `client_max_body_size 10M`
- `app.set('trust proxy', 1)` para obtener IP real detrás de Nginx
- Scripts PM2 en `package.json`: `pm2:start`, `pm2:stop`, `pm2:restart`, `pm2:reload`, `pm2:logs`, `pm2:save`, `deploy`
- `.gitignore` actualizado: excluye `logs/` y `certs/`
- `.env.example` actualizado con variables de producción y ruta de certificado SII

### Changed
- Todos los routers protegidos con `requireAuth` y `requireRol` según área funcional
- `app.js` registra `cookie-parser`, `authRouter` y aplica `requireAuth` a todas las rutas protegidas
- Roles de negocio reemplazan roles genéricos previos (admin/contador/operador → nuevos 5 roles)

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

