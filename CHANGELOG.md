# Changelog

Todos los cambios notables de este proyecto se documentan aquí.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es/1.0.0/),
versionado según [SemVer](https://semver.org/lang/es/).

---

---

## [2.7.1] - 2026-09-09

### Security
- **Frontend XSS**: Refactorizado `topbar.ejs` para erradicar `.innerHTML` con interpolación en la lista de notificaciones, adoptando construcción DOM segura (`document.createElement`, `textContent`).

### Fixed
- **Estándar SII CLP**: Migración `20260909_000057_ajustar-presupuesto-proyecto-clp` y actualización de `ProyectoModel` para convertir `presupuesto` y `costoReal` de `DECIMAL(14,2)` a `BIGINT` (moneda CLP sin decimales).
- **Controlador Facturación**: Eliminada importación redundante de `PdfGenerator`.
- **Estilos de Alertas y Componentes**: Incorporadas reglas CSS para `.alert--error`, `.alert--danger`, `.alert--warning`, `.btn--success`, `.btn--outline`, `.btn--large`, `.badge--gray`, `.badge--mono` y `.card--success` en `public/css/components.css`.
- **Responsive Tables**: Envueltas tablas en `.table-wrapper` en `src/interface/views/inventario/detalle.ejs` y `src/interface/views/proyectos/detalle.ejs` para prevenir desbordamientos en dispositivos móviles.
- **Rutas y Navegación**: Montados `documentosRouter`, `integracionesRouter` y `apiRouter` en `src/interface/http/app.js` y configurada la detección de sección activa en la barra lateral para `/documentos` e `/integraciones`.

### Changed
- **Arquitectura Hexagonal**:
  - Trasladado `DteValidator` a `src/domain/facturacion/services/DteValidator.js` como servicio de dominio puro con re-export retrocompatible en infraestructura.
  - Inyección de dependencias en `ImportarCartolaBCI` y `BancoController`.
  - Creada entidad de dominio `HistorialLaboral` en `src/domain/rrhh/HistorialLaboral.js` para la trazabilidad contractual DT.
- **Manejo de Errores**:
  - Implementado middleware global `errorHandler` con mapeo de excepciones de dominio a códigos HTTP (400, 401, 403, 404, 422, 500) y plantilla de error `500.ejs`.
- **Observabilidad**:
  - Incorporado logger estructurado JSON en `src/infrastructure/logging/logger.js`.

### Added
- **Integraciones DTE (Plugins)**:
  - Nuevo adaptador `OpenFacturaPlugin` para integración con la API de OpenFactura (Haulmer), con soporte para emisión de Facturas (33) y Boletas (39), consulta de estado SII, obtención de PDF oficial y sincronización de compras RCV.
  - Selección y configuración de credenciales de OpenFactura (API Key, Ambiente Sandbox / Producción) en Administración > Configuración.
- **Tooling & DevOps**:
  - Agregados scripts `"test"` y `"test:unit"` a `package.json`.
  - Creado `Dockerfile` multi-stage (`node:20-alpine`) optimizado para producción.
  - Creado `.gitlab-ci.yml` configurado para runner Docker en VPS.
  - Documentación base `README.md` y `LOGBOOK.md`.

---

## [2.7.0] - 2026-05-14

### Added

**Auditoría y Remediación Integral**

- Nueva migración `20260514_000053_correccion-moneda-y-fks` para estandarizar tipos de moneda y corregir llaves foráneas.
- Implementada normalización y validación de RUT centralizada en `src/domain/shared/validarRut.js`.
- Agregada constante `TASA_IVA` en `src/domain/shared/Constantes.js`.
- Nuevo middleware de auditoría y mejoras en el manejo de errores globales.

### Changed

- **Arquitectura**: Desacoplamiento de entidades `Empresa` y `Proveedor` siguiendo principios de diseño limpio.
- **Inventario**: Refactorización de `RegistrarMovimiento` para asegurar integridad atómica entre stock y registros.
- **Vistas**: Actualización de reportes contables (Balance General, Estado de Resultados) con mejor legibilidad y formateo CLP.
- **RRHH**: Mejoras en la vista de detalle de liquidaciones y listados.

### Fixed

- Corregidos problemas de inconsistencia en alias de asociaciones Sequelize (`afpRelacion`, `isapreRelacion`).
- Limpieza de código y optimización de imports en controladores de facturación.
- Ajustes en la lógica de anulación de boletas y creación de facturas.

---

## [2.6.0] - 2026-05-10

### Added

**Arquitectura Orientada a Eventos (v2.0)**

- Implementación de `EventBus` para desacoplamiento de módulos.
- Suscriptores automáticos: `AccountingSubscribers` (asientos automáticos) y `BillingSubscribers`.
- Los cambios de estado en facturas y gastos ahora emiten eventos que la contabilidad procesa de forma asíncrona.

**Módulo Banco — Conciliación Bancaria**

- Nueva funcionalidad de conciliación de movimientos bancarios con facturas y gastos.
- Algoritmo de sugerencias de conciliación basado en montos y fechas.
- Vista de movimientos bancarios rediseñada con métricas de flujo neto.

**Servicios de Infraestructura**

- Nuevo `PdfGenerator` basado en Puppeteer para generación de documentos PDF de alta fidelidad.

### Changed

- **UI/UX**: Refactorización masiva de vistas usando metodología BEM en módulos de Gastos, Proveedores, Inventario y Proyectos.
- **Dashboard**: Nuevas métricas en tiempo real y gráficos de flujo de caja.

### Fixed

- Optimización de consultas en el Libro Diario y Libro Mayor para grandes volúmenes de datos.
- Corrección de bugs menores en la conversión de cotizaciones a facturas.

---

## [2.5.0] - 2026-05-04

### Added

**RRHH — Rol de Usuario RRHH**

- Nueva migración `20260503_000052_agregar-rol-rrhh-usuarios` para agregar campo `rol` a tabla `usuarios`.
- Actualizado modelo `UsuarioModel` para incluir rol.
- Modificaciones en vistas de usuarios para gestión de roles.

### Fixed

- Ajustes en `ObtenerDeclaracionIVA` en módulo contabilidad.
- Mejoras en controladores admin y API.
- Actualizaciones en seed de usuario admin.

---

## [2.4.0] - 2026-05-03

### Added

**Gastos — Importación RCV SII 27 columnas**

- Adaptada la importación CSV del Registro de Compras del SII al formato actual de 27 columnas.
- Nueva migración `20260503_000051_adaptar-gastos-rcv-sii-27cols` con campos `fecha_recepcion`, `tipo_compra` e `iva_no_recuperable` en `gastos`.
- Entidad `Gasto` y modelo Sequelize actualizados para persistir recepción SII, tipo de compra e IVA no recuperable en CLP.
- Documentación técnica agregada para el mapeo del RCV SII.

**Entorno de desarrollo**

- Agregada configuración de DevContainer con PostgreSQL y ajustes de VS Code para el workspace.
- Agregado seed de usuario administrador para inicialización local.

### Fixed

- Ajustes menores de estilos y vistas de listados para consistencia visual.
- `server.js`: mejoras de inicialización y manejo de arranque.

---

## [2.3.1] - 2026-05-01

### Fixed

- `rrhh/asistencia/lista.ejs`: corregido `SyntaxError: Unexpected token '{'` causado por un comentario `//` inline dentro de un bloque `<% %>` que dejaba el bloque `if` sin la palabra clave al compilar EJS con `new Function()`. El bloque de cálculo de resumen de asistencia fue reescrito con etiquetas EJS correctamente separadas.

---

## [2.3.0] - 2026-05-01

### Added

**Módulo Documentos — Repositorio Documental**

- Nuevo módulo `documentos` con arquitectura hexagonal completa (domain, application, infrastructure, interface).
- Entidad `DocumentoGenerado` con validación de tipos (`factura`, `boleta`, `cotizacion`, `orden_compra`, `liquidacion_sueldo`).
- Puerto `IDocumentoRepository` con métodos `guardar`, `listar`, `buscarPorId`, `buscarPorReferencia`.
- Use cases: `GuardarDocumento` (fire-and-forget, silent-failure), `ListarDocumentos`, `ObtenerDocumento`.
- Migración `20260501_000050_crear-tabla-documentos-generados`: tabla `documentos_generados` con índices por tipo+referencia y fecha.
- Modelo Sequelize `DocumentoGeneradoModel` con mapeo camelCase ↔ snake_case.
- Repositorio `SequelizeDocumentoRepository` con listado paginado (sin `contenidoHtml` por rendimiento).
- Controlador `DocumentosController` con rutas `GET /documentos` (listado con filtro por tipo) y `GET /documentos/:id` (reproduce el HTML guardado).
- Vista `documentos/lista.ejs`: tabla con filtro por tipo, paginación y enlace al documento origen.
- Enlace **Documentos** agregado al sidebar para todos los roles.

**Sistema de Plantillas — Tipos extendidos**

- `PlantillaDocumento`: `TIPOS_VALIDOS` ampliados a 7 tipos: `factura`, `boleta`, `cotizacion`, `orden_compra`, `liquidacion_sueldo`, `nota_de_venta`, `presupuesto`.
- Vistas de Plantillas (crear/editar/lista) actualizadas con los nuevos tipos y etiquetas descriptivas.

**Botones de Impresión — Vistas de Detalle**

- Botón "Imprimir / PDF" agregado en las vistas de detalle de: Boletas, Cotizaciones, Órdenes de Compra y Liquidaciones de Sueldo.
- Cada controlador `imprimir` ahora persiste el HTML generado en `documentos_generados` de forma no-bloqueante.

**Órdenes de Compra — Selector de Productos**

- Formulario de creación de OC con buscador de productos del inventario integrado.
- Autocompletado de precio unitario al seleccionar un producto.

### Fixed

**OC → Inventario: Actualización de Stock**

- `CambiarEstadoOrdenCompra`: al marcar una OC como `recibida`, se descuenta automáticamente el stock de cada ítem usando `RegistrarMovimiento` (tipo `entrada`).
- `CrearProducto` y `InventarioController`: correcciones menores de validación.

**Gastos → Proyectos: Vinculación de Costos**

- `CrearGasto`: al registrar un gasto vinculado a un proyecto, se actualiza el costo real del proyecto.
- `ObtenerProyecto` y `ProyectosController`: vista de detalle incluye gastos asociados con totales actualizados.

**Liquidaciones de Sueldo — Vista de Detalle**

- Vista `rrhh/liquidaciones/detalle.ejs` refactorizada con layout BEM completo, desglose de haberes y descuentos, y botón de impresión.

---

## [2.2.0] - 2026-04-21

### Added

**Plantillas ODT — Integración Carbone**

- Soporte para plantillas de documentos en formato ODT como alternativa a EJS, procesadas con Carbone y exportadas a PDF.
- Integración de `carbone ^3.8.2` y `multer ^2.1.1` como nuevas dependencias de producción.
- Upload de archivos ODT vía Multer con validación de extensión `.odt` y límite de 10 MB.
- Entidad `PlantillaDocumento` actualizada: campo `formato` auto-detectado (`ejs` | `odt`), nueva propiedad `rutaOdt`.
- `AdminController` ampliado con rutas de subida y renderizado ODT (Carbone) y rutas EJS existentes.
- Migración `20260421_000049_plantillas-soporte-odt`: columna `ruta_odt VARCHAR(500) NULL` en `plantillas_documentos`; `contenido_ejs` pasa a nullable para compatibilidad ODT.
- Vistas de plantillas (crear/editar/lista) actualizadas con selector de formato y campo de carga de archivo ODT.

### Fixed

**Mejoras de UX — Múltiples módulos**

- Vistas de RRHH (AFP, Isapres, asistencia, empleados, edición) refactorizadas con estilos BEM consistentes.
- Vistas de Proyectos (crear/editar) con formularios mejorados.
- Vista de Gastos — Órdenes de compra: formulario de creación actualizado.
- Correcciones menores en vistas de Facturación, Boletas, Inventario, Integraciones y Clientes.

**Correcciones de Casos de Uso**

- `ConvertirCotizacionAFactura`: corrección de lógica de conversión.
- `EliminarCliente`: validaciones adicionales.
- `CambiarEstadoFactura`: ajuste en flujo de cambio de estado.

---

## [2.1.0] - 2026-04-21

### Added

**Módulo Integraciones API**

- Nuevo módulo `integraciones` con arquitectura hexagonal completa (domain, application, infrastructure, interface).
- Entidad `Integracion` con gestión de permisos por módulo y estado activo/revocado.
- Use cases: `CrearIntegracion`, `ListarIntegraciones`, `RevocarIntegracion`, `RegenerarApiKey`.
- Migración `20260421_000048_crear-tabla-integraciones` — tabla `integraciones` en PostgreSQL.
- Middleware `apiKeyMiddleware.js` con `requireApiKey` (validación JWT + BD) y `requirePermiso(modulo)`.
- API pública v1 (`/api/v1`) con 11 endpoints: clientes, facturas, cotizaciones, proyectos, inventario, gastos y RRHH.
- UI de gestión de integraciones (`/admin/integraciones`) con tabla de API keys y modales BEM.
- `API.md` con documentación completa de la API pública, incluyendo autenticación, permisos y ejemplos cURL.

**API v1 — Módulo RRHH**

- `GET /api/v1/rrhh/colaboradores` — lista colaboradores activos, soporta filtros `?q` y `?departamento`.
- `GET /api/v1/rrhh/colaboradores/:id` — detalle de colaborador.
- `POST /api/v1/rrhh/asistencia` — registra asistencia individual o batch desde sistemas externos (reloj biométrico, app móvil). Retorna `guardados[]` + `errores[]`.
- `GET /api/v1/rrhh/asistencia` — consulta registros por `?empleadoId` y `?periodo=AAAAMM`.

**Rol RRHH + Sidebar por rol**

- Nuevo rol `rrhh` con acceso exclusivo al módulo de recursos humanos.
- Sidebar filtrado dinámicamente según los permisos del rol autenticado.
- Vista de edición de usuarios actualizada para asignar rol `rrhh`.

**RRHH — Cumplimiento Código del Trabajo Chile**

- Nuevo módulo `src/domain/rrhh/calendarioLaboral.js` con `calcularDiasHabiles()`, `esFindeSemana()`, `esSabado()`, `esDomingo()`.
- Nuevo tipo de asistencia `trabajo_fin_de_semana` (art. 38 CT — trabajo en día de descanso con pacto expreso).
- `GenerarLiquidacion` actualizado: días hábiles calculados automáticamente por `calcularDiasHabiles(periodo, tipoJornada)` en lugar de valor fijo 30.
- Soporte para `tipoJornada: 'jornada5'` (lunes-viernes) y `'jornada6'` (lunes-sábado).
- Vista de registro de asistencia detecta automáticamente fechas de fin de semana y selecciona el tipo correcto.
- Badges `badge--orange` para marcar registros de fin de semana en listados.

### Fixed

**Bugs EJS — Seguridad y UX**

- Corregidos 22 bugs en vistas EJS: uso incorrecto de `<%- %>` con datos de usuario (XSS), rutas de edición rotas, estados de facturas/boletas inconsistentes, botones inaccesibles y badges faltantes.
- Corregido import de `requireRol` (estaba en `authMiddleware.js`, no en archivo separado).
- Corregido nombre de export `requireAuth` en routers de integraciones.
- Corregidas rutas relativas en `apiRouter.js` (profundidad `../../../../`).

---

## [2.0.7] - 2026-04-20

### Fixed

**HOTFIX - Bugs Críticos en Módulo de Usuarios**

**Bug #3 - Mi Perfil redirige al login (CRÍTICO)**

- **Error:** Al hacer click en "Mi Perfil" del dropdown, redirige al login
- **Causa Raíz 1:** El controlador intentaba leer `req.usuario` pero el middleware `requireAuth` solo establece `res.locals.usuario`
- **Causa Raíz 2:** Las rutas `/usuarios/perfil` estaban dentro del router usuarios, protegido por `requireRol('administracion')`
- **Solución:**
  - Actualizado `perfil()` para usar `res.locals.usuario?.id`
  - Actualizado `cambiarPassword()` para usar `res.locals.usuario?.id`
  - Actualizado `eliminar()` para validar con `res.locals.usuario`
  - **Movidas las rutas de perfil a `app.js`** para que estén accesibles a TODOS los usuarios autenticados
  - Ahora `/usuarios/perfil` y `/usuarios/cambiar-password` solo requieren `requireAuth` (no rol admin)
- **Archivos modificados:**
  - `src/interface/http/usuarios/UsuariosController.js` (3 funciones corregidas)
  - `src/interface/http/app.js` (rutas de perfil movidas antes del middleware de rol)
  - `src/interface/http/usuarios/usuariosRouter.js` (eliminadas rutas de perfil duplicadas)

**Bug #2 - Dropdown del menú de usuario con problemas visuales (ALTA)**

- **Error:** El dropdown se mezclaba visualmente con otros elementos del topbar
- **Solución:**
  - Aumentado `z-index` de 1000 a 9999 para asegurar que esté por encima de todo
  - Mejorado `box-shadow` con sombra más prominente y multicapa
  - Cambiado background a `#ffffff` sólido (no transparente) para mejor contraste
- **Archivos modificados:**
  - `public/css/layouts.css` (sección `.topbar__dropdown`)

**Bug #4 - Botones de acción sin estilos diferenciados (MEDIA)**

- **Error:** Los botones Editar y Eliminar no tenían estilos específicos de hover
- **Error Adicional:** Faltaban badges `.badge--teal` y `.badge--orange` usados en la tabla de usuarios
- **Solución:**
  - Agregado `.btn-icon--edit` con hover azul (accent)
  - Agregado `.btn-icon--delete` con hover rojo (danger)
  - Agregado tamaño de íconos SVG (18px × 18px)
  - Agregado `border: none` y `background: none` para formularios inline
  - Agregados badges `.badge--teal` y `.badge--orange`
- **Archivos modificados:**
  - `public/css/components.css` (secciones `.btn-icon` y `.badge`)

**Bug #1 - Botón Cancelar sin estilo (MEDIA)**

- **Error:** El botón "Cancelar" en cambiar-password.ejs usaba `.btn--secondary` que no existía
- **Solución:**
  - Agregado `.btn--secondary` con estilo ghost (transparente, borde gris)
  - Hover con fondo gris claro
- **Archivos modificados:**
  - `public/css/components.css` (después de `.btn--primary`)

**Nota sobre Bug #5 (Sidebar info):**

- Revisado el `sidebar.ejs` - El footer con información del usuario ES funcional y necesario
- No se requiere eliminar ninguna sección, todo está correctamente implementado

---

## [2.0.6] - 2026-04-20

### Fixed

**HOTFIX - Error en consultas de usuarios**

- **Error:** `column "createdAt" does not exist` en producción al listar/editar usuarios
- **Causa:** PostgreSQL usa snake_case (`creado_en`, `actualizado_en`) pero queries usaban camelCase (`createdAt`)
- **Solución:**
  - Removidas referencias a `createdAt` de queries en `UsuariosController.js`
  - Removidas secciones "Cuenta creada" de vistas `perfil.ejs` y `editar.ejs`
  - Solo mostrar "Último acceso" en auditoría
- **Archivos modificados:**
  - `src/interface/http/usuarios/UsuariosController.js` (3 queries corregidas)
  - `src/interface/views/usuarios/editar.ejs` (removida sección createdAt)
  - `src/interface/views/usuarios/perfil.ejs` (removida sección createdAt)

---

## [2.0.5] - 2026-04-20

### Added

**Perfil de Usuario y Cambio de Contraseña**

- ✅ **Vista de Perfil:** `/usuarios/perfil` - Información personal, rol y auditoría
- ✅ **Cambio de Contraseña:** `/usuarios/cambiar-password` - Formulario seguro con validaciones
- ✅ **Menú Dropdown:** Topbar ahora incluye menú de usuario con opciones:
  - Mi Perfil
  - Cambiar Contraseña
  - Cerrar Sesión (movido al dropdown)
- ✅ **Validaciones de Seguridad:**
  - Verificación de contraseña actual antes del cambio
  - Mínimo 8 caracteres
  - Confirmación de contraseña nueva
  - Validación client-side y server-side
- ✅ **UX Mejorado:** Dropdown interactivo con animaciones CSS

**Nuevas Vistas EJS:**

- `usuarios/perfil.ejs` - Vista de perfil del usuario actual
- `usuarios/cambiar-password.ejs` - Formulario de cambio de contraseña

**Nuevas Rutas:**

- `GET /usuarios/perfil` - Ver perfil del usuario actual
- `GET /usuarios/cambiar-password` - Mostrar formulario de cambio
- `POST /usuarios/cambiar-password` - Procesar cambio de contraseña

**Archivos Modificados:**

- `src/interface/http/usuarios/UsuariosController.js` (+90 líneas - 3 nuevas funciones)
- `src/interface/http/usuarios/usuariosRouter.js` (3 rutas nuevas)
- `src/interface/views/partials/topbar.ejs` (dropdown con JavaScript inline)
- `public/css/layouts.css` (+75 líneas - estilos dropdown)
- `public/css/components.css` (+90 líneas - info-grid, alerts)

### Security

- **Contraseñas:** bcrypt hash con factor 12
- **Autenticación:** Validación de contraseña actual obligatoria
- **Sesión:** Solo el usuario autenticado puede cambiar su contraseña

---

## [2.0.4] - 2026-04-20

### Added

**CRUD Completo de Usuarios**

- ✅ **Crear usuarios:** Formulario completo con validaciones (nombre, email, contraseña, rol, estado)
- ✅ **Editar usuarios:** Actualización de datos, cambio opcional de contraseña
- ✅ **Eliminar usuarios:** Confirmación antes de eliminar, protección contra auto-eliminación
- ✅ **Hash de contraseñas:** bcrypt con factor 12 para seguridad
- ✅ **Validación email único:** Previene duplicados en base de datos
- ✅ **Roles disponibles:** administracion, contador, comercial, bodega, operaciones
- ✅ **Estados:** Activo/Inactivo con radio buttons

**Nuevas Vistas EJS:**

- `usuarios/crear.ejs` - Formulario de creación
- `usuarios/editar.ejs` - Formulario de edición con auditoría

**Nuevas Rutas:**

- `GET /usuarios/nuevo` - Mostrar formulario crear
- `POST /usuarios/nuevo` - Procesar creación
- `GET /usuarios/:id/editar` - Mostrar formulario editar
- `POST /usuarios/:id/editar` - Procesar actualización
- `POST /usuarios/:id/eliminar` - Eliminar usuario

**Archivos Modificados:**

- `src/interface/http/usuarios/UsuariosController.js` (+135 líneas)
- `src/interface/http/usuarios/usuariosRouter.js` (6 rutas)
- `src/interface/views/usuarios/lista.ejs` (botón "Nuevo Usuario" + acciones editar/eliminar)

### Removed

- ❌ **hotfix-migrations.js:** Archivo temporal innecesario (fallback ya implementado en repositorio)

---

## [2.0.3] - 2026-04-20

### Fixed

**HOTFIX - Rutas incorrectas en vistas admin AFP/Isapres**

- **Error:** `Could not find the include file "../../partials/head"` en vistas de administración
- **Solución:** Corregidas rutas de includes de `../../partials/` a `../partials/` en 6 vistas:
  - `admin-afp-lista.ejs`
  - `admin-afp-crear.ejs`
  - `admin-afp-editar.ejs`
  - `admin-isapres-lista.ejs`
  - `admin-isapres-crear.ejs`
  - `admin-isapres-editar.ejs`
- **Causa:** Vistas están en `views/rrhh/` no en `views/rrhh/admin/`, por lo tanto los partials están 1 nivel arriba, no 2
- **Impacto:** Vistas de administración AFP/Isapres ahora renderizan correctamente

---

## [2.0.2] - 2026-04-20

### Fixed

**HOTFIX - Error en migración Isapres**

- **Error:** `value too long for type character varying(10)` al insertar código 'NUEVAMASVIDA' (12 caracteres)
- **Solución:**
  - Aumentado `isapres.codigo` de VARCHAR(10) a VARCHAR(15) en migración `20260420_000046_crear-tabla-isapres.js`
  - Actualizado `IsapreModel.js` para coincidir con esquema de migración
- **Impacto:** Permite ejecutar migración de Isapres correctamente en producción

---

## [2.0.1] - 2026-04-20

### Fixed

**HOTFIX CRÍTICO - Compatibilidad retroactiva AFP/Isapre**

- **Error en producción:** `SequelizeEmpleadoRepository.listar()` y `buscarPorId()` fallaban si las migraciones AFP/Isapre no estaban ejecutadas
- **Solución:** Agregado try/catch en métodos del repositorio que detecta si columnas `afp_id`/`isapre_id` no existen y hace fallback a query sin includes
- **Comportamiento:** Sistema funciona correctamente tanto con migraciones ejecutadas como sin ejecutar
- **Archivos modificados:**
  - `src/infrastructure/repositories/SequelizeEmpleadoRepository.js`: Métodos `listar()` y `buscarPorId()` con fallback
  - `src/infrastructure/database/models/associations.js`: Corregidas foreignKey de `afpId`/`isapreId` (camelCase) a `afp_id`/`isapre_id` (snake_case) para coincidir con PostgreSQL

**Impacto:** Permite desplegar 2.0.0 sin romper el sistema si las migraciones no se ejecutan inmediatamente.

---

## [2.0.0] - 2026-04-20

### Breaking Changes

**Migraciones obligatorias:**

- `20260420_000044_crear-tabla-afp.js`: Crea tabla AFP con 7 instituciones chilenas precargadas
- `20260420_000045_agregar-afp-id-empleados.js`: Agrega FK afp_id a tabla empleados
- `20260420_000046_crear-tabla-isapres.js`: Crea tabla Isapres con 6 instituciones precargadas
- `20260420_000047_agregar-isapre-empleados.js`: Agrega campos tipo_prevision, isapre_id, plan_isapre, cotizacion_pactada_isapre a empleados

⚠️ **Requiere ejecutar `npm run migrate` antes de desplegar esta versión.**

### Added

#### Módulo RRHH - Sistema de Previsión Social (AFP e Isapres)

**Backend:**

- Nuevo controlador `AdminPrevisionController` con 10 endpoints para gestión de AFP e Isapres
- Rutas Express protegidas con `requireRol('administracion')` para administración de previsión
- Integración completa con casos de uso existentes (`ListarAfps`, `CrearAfp`, `ActualizarAfp`, `ObtenerAfp`, `ListarIsapres`, `CrearIsapre`, `ActualizarIsapre`, `ObtenerIsapre`)
- Contador de empleados afiliados por AFP/Isapre en vistas de edición
- Validación de negocio: advertencia al desactivar AFP/Isapre con empleados activos

**Frontend - Vistas EJS (6 archivos nuevos):**

- `admin-afp-lista.ejs`: Lista de AFP con filtros por estado, buscador, estadísticas (total/activas/inactivas)
- `admin-afp-crear.ejs`: Formulario crear AFP con cálculo en tiempo real de descuento total (10% + comisión)
- `admin-afp-editar.ejs`: Formulario editar AFP con información de empleados afiliados y auditoría
- `admin-isapres-lista.ejs`: Lista de Isapres con métricas de empleados Fonasa vs Isapre
- `admin-isapres-crear.ejs`: Formulario crear Isapre con validaciones
- `admin-isapres-editar.ejs`: Formulario editar Isapre con contador de afiliados

**Frontend - Estilos CSS:**

- `admin-prevision.css` (290 líneas):
  - Clases BEM para badges de comisión AFP (`.afp-comision--baja/media/alta`)
  - Componentes de previsión (`.prevision-section`, `.prevision-field`)
  - Radio buttons personalizados (`.radio-option`)
  - Campos condicionales animados (`.conditional-fields`)
  - Alerts contextuales mejorados (`.alert--info/warning/error`)
- `layouts.css` actualizado (+50 líneas):
  - Dropdown sidebar con `<details>` nativo (`.sidebar__dropdown`, `.sidebar__submenu`, `.sidebar__sublink`)

**Frontend - JavaScript Cliente (3 archivos nuevos):**

- `admin-afp.js`: Validación código AFP, cálculo descuento total en tiempo real, buscador tabla, confirmación desactivación
- `admin-isapres.js`: Validación código Isapre, buscador tabla, confirmación desactivación
- `empleado-prevision.js`: Toggle Fonasa/Isapre, carga dinámica comisión AFP, validación cotización Isapre >= 7%, validación formulario pre-submit

**Navegación:**

- Sidebar actualizado con menú desplegable "Configuración" en sección RRHH (AFP/Isapres)
- Breadcrumbs completos en todas las vistas de administración de previsión

**Documentación:**

- `INFORME_UX_RRHH.md`: Auditoría exhaustiva de UX/UI con hallazgos, recomendaciones y checklist de estándares
- `IMPLEMENTACION_VISTAS_RRHH.md`: Resumen ejecutivo de implementación con métricas y próximos pasos

### Changed

#### Módulo RRHH

- `rrhhRouter.js`: Agregadas 10 rutas nuevas para administración de AFP e Isapres
- `sidebar.ejs`: Variable `enConfigRRHH` agregada para detectar vistas de configuración de previsión
- `SequelizeEmpleadoRepository.js`: Incluye relaciones AFP/Isapre en queries, actualizado `#toEntity()` y `guardar()`
- `RrhhController.js`: Carga AFP/Isapres activas en formularios, validación lógica Isapre (institución + plan + cotización >= 7%)
- `crear.ejs` y `editar.ejs`: Agregada sección "Previsión Social" con selector AFP, radio Fonasa/Isapre, campos condicionales Isapre
- `detalle.ejs`: Muestra AFP con badge de comisión, Isapre con plan y cotización, descuentos calculados vía getters de dominio
- `components.css`: Agregados estilos `.radio-group`, `.radio-label`, `.badge--blue`, `.badge--purple`

### Security

- **XSS:** Uso estricto de `<%= %>` en todas las vistas (escapado automático)
- **RBAC:** Todas las rutas de administración requieren rol `administracion`
- **JavaScript:** Uso exclusivo de `.textContent` para manipulación DOM (no `.innerHTML`)
- **Validación:** Doble validación cliente + servidor en formularios

### Performance

- Buscadores en tablas con event debouncing implícito
- Animaciones CSS con `transform` para mejor rendimiento
- Carga condicional de campos Isapre (solo si está seleccionada)

### Fixed

#### Módulo Facturación — Auditoría de Seguridad e Integridad

**🔴 Críticos (2 corregidos):**

- **C1 - XSS en `crear.js`**: Refactorizado para eliminar uso de `.innerHTML` con datos del servidor (líneas 44-115), ahora usa `document.createElement()` + `.textContent` siguiendo patrón de `editar.js`
- **C2 - Documentación incompleta**: Actualizado `AGENTS.md` para documentar excepciones de seguridad permitidas: `<%- include() %>` solo para partials estáticos, nunca para datos de usuario

**🟠 Alta Prioridad (2 corregidos):**

- **A1 - Validación faltante en `ActualizarFactura`**: Agregada inyección de `clienteRepo` y validación de existencia + estado activo del cliente antes de actualizar factura (líneas 9-11, 35-43)
- **M6 - Validaciones insuficientes en `CrearFactura`**: Agregada inyección de `clienteRepo` y validaciones exhaustivas: cliente existe y activo, items no vacíos, cantidades > 0, precios >= 0 (líneas 4-6, 17-49)

**🟡 Media Prioridad (5 corregidos):**

- **M4 - Race condition en `guardar()`**: Refactorizado `SequelizeFacturaRepository.guardar()` para usar transacción única que engloba tanto `#siguienteNumero()` como `FacturaModel.create()`, previniendo números de factura duplicados bajo carga concurrente (líneas 40-73)
- **M5 - Formateo CLP incorrecto**: Agregado `maximumFractionDigits: 0` a todos los `toLocaleString('es-CL')` de moneda, cumpliendo estándar chileno de enteros sin decimales
- **M1 - Comentario faltante en migración**: Agregado comentario explicativo en línea 30 de `20260415_000000_crear-tabla-facturas.js` documentando razón del cambio a `cliente_id` nullable (soporte de boletas a consumidor final)
- **M2 - Campos DTE huérfanos**: Agregados campos `estadoDte`, `glosaEstadoDte`, `errCodeDte` a `FacturaModel.js` para futura integración con SII (líneas 25-27)
- **M3 - Acoplamiento no documentado**: Agregados comentarios técnicos en `CambiarEstadoFactura.js` explicando acoplamiento inevitable entre módulos Facturación y Contabilidad (líneas 1-17)

**Archivos modificados (10):**

- `public/js/facturacion/crear.js`
- `src/application/facturacion/ActualizarFactura.js`
- `src/application/facturacion/CrearFactura.js`
- `src/application/facturacion/CambiarEstadoFactura.js`
- `src/infrastructure/repositories/SequelizeFacturaRepository.js`
- `src/infrastructure/database/models/FacturaModel.js`
- `src/infrastructure/database/migrations/20260415_000000_crear-tabla-facturas.js`
- `src/interface/http/facturacion/FacturacionController.js`
- `AGENTS.md`
- `plan.md`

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
