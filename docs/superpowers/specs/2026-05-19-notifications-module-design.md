# Diseño Técnico: Módulo de Notificaciones del Sistema (v1.0)

**Fecha:** 2026-05-19
**Estado:** Borrador
**Tema:** Implementación de un sistema de alertas internas basadas en eventos para informar a los usuarios sobre cambios críticos en el ERP.

## 1. Contexto y Objetivos
Cúbica ERP genera múltiples eventos de negocio (pagos, recepciones, quiebres de stock). Actualmente, los usuarios deben navegar a cada módulo para enterarse de estos cambios. El objetivo es centralizar estas novedades en una campana de notificaciones en la barra superior.

**Objetivos:**
- Proporcionar visibilidad inmediata de eventos críticos.
- Implementar un sistema persistente (base de datos) para que las notificaciones no se pierdan.
- Mantener la coherencia visual con el diseño actual (BEM, CSS Vanilla).

## 2. Modelo de Datos (Migración)

### 2.1 Tabla `notificaciones`
Se creará la tabla para almacenar las alertas dirigidas a los usuarios:
- `id`: Primary Key.
- `titulo`: `VARCHAR(100)` (ej. "Stock Bajo").
- `mensaje`: `TEXT` (ej. "El producto X ha llegado al mínimo").
- `tipo`: `VARCHAR(20)` (valores: `info`, `success`, `warning`, `error`).
- `leida`: `BOOLEAN` (default: `false`).
- `vinculo`: `VARCHAR(255)` (URL opcional para navegar al documento relacionado).
- `usuario_id`: `INTEGER` (Nullable: si es null, es para todos los administradores).
- `created_at`: Timestamp.

## 3. Lógica de Negocio: `NotificationSubscribers`

Se creará un nuevo suscriptor en `src/infrastructure/events/NotificationSubscribers.js` que escuchará los eventos existentes del `EventBus`:

| Evento Escuchado | Título Notificación | Mensaje Dinámico | Tipo |
| :--- | :--- | :--- | :--- |
| `PRODUCTO_STOCK_ACTUALIZADO` | **Stock Bajo** | "Producto [Nombre] llegó a [Cant] unidades." (Solo si < mínimo) | `warning` |
| `FACTURA_PAGADA` | **Pago Recibido** | "Se ha registrado el pago de la Factura #[Número]." | `success` |
| `ORDEN_COMPRA_RECIBIDA` | **OC Recepcionada** | "La Orden de Compra #[Número] ha sido recibida." | `info` |

## 4. Arquitectura UI (SSR)

### 4.1 Backend (Middleware de Notificaciones)
Para que las notificaciones estén disponibles en todas las páginas, se añadirá un middleware en `app.js` que:
1. Obtenga las últimas 5 notificaciones no leídas del usuario actual.
2. Cuente el total de no leídas para el "punto rojo".
3. Guarde estos datos en `res.locals.notificaciones`.

### 4.2 Frontend (`topbar.ejs`)
- Se activará el botón de campana reservado.
- Se implementará un panel desplegable (dropdown) usando el mismo patrón del menú de usuario.
- El panel mostrará la lista de notificaciones con sus iconos correspondientes.

## 5. Plan de Implementación
1. Crear migración para tabla `notificaciones`.
2. Implementar entidad `Notificacion` y su repositorio Sequelize.
3. Crear `NotificationSubscribers.js` y registrarlo en `app.js`.
4. Implementar el middleware global para cargar notificaciones en `res.locals`.
5. Actualizar la vista `topbar.ejs` y añadir estilos en `layouts.css`.
6. Añadir ruta `POST /notificaciones/:id/leer` para marcar como leídas vía fetch/formulario.
