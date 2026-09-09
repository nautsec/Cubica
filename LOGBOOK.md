# Registro de Bitácora (LOGBOOK) — Cúbica ERP

## [2026-09-09] — Auditoría Técnica Integral y Remediación de Estándares

### Contexto
Se solicitó una auditoría completa del código y la arquitectura del repositorio respecto a las directrices de `AGENTS.md`, `GEMINI.md` y lineamientos globales de arquitectura hexagonal y normativa tributaria chilena (SII).

### Hallazgos Identificados
1. **Seguridad Frontend (XSS)**: Uso inseguro de `.innerHTML` con interpolación de variables en la renderización de notificaciones dentro de `src/interface/views/partials/topbar.ejs`.
2. **Estándar SII Moneda CLP**: El modelo `ProyectoModel.js` utilizaba `DECIMAL(14, 2)` en `presupuesto` y `costoReal`, incumpliendo la regla de CLP en enteros (`INTEGER`/`BIGINT`).
3. **Acoplamiento Hexagonal**:
   - `DteValidator` residía en `infrastructure/services/` cuando su lógica correspondía a un servicio puro de dominio. Casos de uso lo importaban desde infraestructura.
   - `ImportarCartolaBCI` instanciaba directamente repositorios Sequelize en lugar de recibirlos por inyección.
   - Ausencia de la entidad de dominio `HistorialLaboral`.
4. **Manejo de Errores y Logging**:
   - Falta de middleware centralizado de errores en Express 4.
   - Import duplicado de `PdfGenerator` en `FacturacionController.js`.
   - Falta de logger estructurado JSON y proliferación de `console.log`.
5. **DevOps & Tooling**:
   - Falta de script `test` en `package.json`.
   - Inexistencia de `Dockerfile`, `.gitlab-ci.yml`, `README.md` y `LOGBOOK.md`.

### Acciones Realizadas
- Refactorización de `topbar.ejs` utilizando `document.createElement()`, `setAttribute()` y `textContent`.
- Creación de migración `20260909_000057_ajustar-presupuesto-proyecto-clp.js` y actualización de `ProyectoModel.js` a `DataTypes.BIGINT`.
- Creación del servicio de dominio `src/domain/facturacion/services/DteValidator.js` y re-export en infraestructura.
- Inyección de dependencias en `ImportarCartolaBCI.js` y `BancoController.js`.
- Creación de la entidad pura de dominio `HistorialLaboral.js` y actualización de `IHistorialLaboralRepository.js` y `ActualizarEmpleado.js`.
- Eliminación del import duplicado en `FacturacionController.js`.
- Creación del middleware centralizado `src/interface/http/middlewares/errorHandler.js` y vista `500.ejs`.
- Creación de logger estructurado en `src/infrastructure/logging/logger.js`.
- Creación de `Dockerfile` multi-stage (`node:20-alpine`) y `.gitlab-ci.yml`.
- Creación de documentación `README.md`, `LOGBOOK.md` y actualización de `CHANGELOG.md`.

## [2026-09-09] — Integración con Sistema de Facturación OpenFactura (Haulmer)

### Contexto
Implementación de un nuevo adaptador de facturación electrónica dentro del sistema de plugins de Cúbica ERP para soportar OpenFactura (Haulmer), permitiendo timbrado ante el SII, emisión de DTEs, consulta de estado, obtención de PDF y sincronización con el Registro de Compras y Ventas (RCV).

### Acciones Realizadas
- Creación de `src/infrastructure/plugins/openfactura/OpenFacturaPlugin.js` extendiendo `IBillingPlugin`.
- Soporte para ambientes Sandbox (`dev-api.haulmer.com`) y Producción (`api.haulmer.com`) con autenticación vía header `ApiKey`.
- Mapeo de entidades `Factura` (33) y `Boleta` (39) a la estructura JSON oficial de OpenFactura.
- Registro dinámico en `PluginRegistry.js` bajo el identificador `'openfactura'`.
- Actualización de `src/interface/views/admin/configuracion.ejs` y `AdminController.js` para selección del proveedor OpenFactura y configuración de ambiente (`sandbox` / `production`).
- Implementación de suite de pruebas unitarias en `tests/unit/OpenFacturaPlugin.test.js`.

## [2026-09-09] — Auditoría de Bugs Visuales y UX en Todos los Módulos

### Contexto
Auditoría exhaustiva de las vistas EJS y estilos CSS en busca de inconsistencias visuales, desbordamientos responsive en tablas, elementos no estilizados y rutas huérfanas en la barra de navegación.

### Hallazgos Identificados
1. **Clases de Alert Faltantes (`components.css`)**: `.alert--error`, `.alert--danger` y `.alert--warning` carecían de definición de estilos en el CSS compartido de componentes, provocando que los mensajes de error y advertencia en más de 25 vistas se mostraran sin color de fondo ni bordes de estado.
2. **Desbordamiento Horizontal Móvil en Tablas**: 
   - `inventario/detalle.ejs`: la tabla de historial de movimientos no estaba contenida en `.table-wrapper`.
   - `proyectos/detalle.ejs`: la tabla de facturas vinculadas no estaba contenida en `.table-wrapper`.
3. **Botones y Badges no Estilizados**:
   - Botones: `.btn--success`, `.btn--outline`, `.btn--large` y `.btn--icon` carecían de reglas CSS globales.
   - Badges: `.badge--gray` (para elementos inactivos) y `.badge--mono` (para códigos de cuentas contables) no estaban definidos.
   - Tarjetas: `.card--success` para resaltar totales a pagar en liquidaciones.
4. **Rutas Desconectadas y Navegación Rota (`app.js`)**:
   - `documentosRouter` (`/documentos`) no estaba montado en Express, generando 404 al acceder al repositorio documental desde la barra lateral.
   - `integracionesRouter` (`/integraciones`) y `apiRouter` (`/api/v1`) no estaban montados.
   - `resolveActiveNavigation()` no reconocía `/documentos` ni `/integraciones`, impidiendo el resaltado activo del menú lateral.

### Acciones Realizadas
- Incorporación en `public/css/components.css` de:
  - `.alert--error`, `.alert--danger`, `.alert--warning` y modernización de `.alert--info` usando variables de color del sistema (`--color-danger-bg`, `--color-warning-bg`, etc.).
  - Variantes de botón `.btn--success`, `.btn--outline`, `.btn--large` y alias `.btn--icon`.
  - Modificadores `.badge--gray`, `.badge--mono` y `.card--success`.
- Envoltura de las tablas con `<div class="table-wrapper">` en `src/interface/views/inventario/detalle.ejs` y `src/interface/views/proyectos/detalle.ejs`.
- Montaje de rutas y resolución de estado activo en `src/interface/http/app.js`:
  - `app.use('/documentos', requireAuth, documentosRouter)`.
  - `app.use('/integraciones', requireAuth, requireRol('administracion'), integracionesRouter)`.
  - `app.use('/api/v1', apiRouter)`.
  - Mapeo de `activeSection` para `/documentos` e `/integraciones`.
