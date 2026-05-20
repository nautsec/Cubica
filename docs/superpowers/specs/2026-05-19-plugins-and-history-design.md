# Diseño Técnico: Sistema de Plugins y Historial Laboral (v1.0)

**Fecha:** 2026-05-19
**Estado:** Borrador
**Tema:** Implementación de trazabilidad laboral y arquitectura de extensibilidad para integraciones externas (SII).

## 1. Contexto y Objetivos
Cúbica ERP requiere una forma de integrarse con proveedores de facturación electrónica (SimpleFactura, Facto, etc.) sin quedar acoplado a uno solo. Además, se requiere auditar los cambios en las condiciones laborales de los empleados.

**Objetivos:**
- Crear un sistema de plugins que habilite/deshabilite funciones externas dinámicamente.
- Mantener la operación local por defecto (Privacy-first / Local-first).
- Automatizar el registro de cambios históricos en RRHH.

## 2. Sistema de Plugins (Arquitectura de Adaptadores)

### 2.1 Interfaz de Plugin (`IBillingPlugin`)
Definiremos un contrato estándar que todos los plugins deben cumplir:
- `sincronizarRCV(periodo)`: Extrae compras del SII.
- `emitirDTE(documento)`: Envía el XML al SII/Proveedor.
- `consultarEstado(folio)`: Verifica validez en el SII.

### 2.2 Gestión de Activación
- Se añadirá un campo `plugin_activo` y `plugin_config` (JSON) en la tabla `configuracion`.
- **Modo Local (Default):** Si no hay plugin activo, los botones de "Emitir al SII" o "Sincronizar" estarán ocultos o deshabilitados.
- **Modo Integrado:** Al activar un plugin, se habilitan las rutas de infraestructura que llaman al proveedor externo.

## 3. Historial Laboral (RRHH)

### 3.1 Detección Automática de Cambios
Se modificará `ActualizarEmpleado.js` para realizar una comparación profunda:
1. Cargar estado actual del empleado.
2. Comparar `sueldoBase`, `cargo`, `departamento` y `tipoContrato` con los nuevos datos.
3. Por cada cambio detectado, generar una entrada en `historial_laboral`.

## 4. Cambios en el Modelo de Datos
- **Configuración:** Soporte para guardar el plugin seleccionado.
- **Historial Laboral:** El modelo ya existe, se activará su uso en la capa de aplicación.

## 5. Plan de Implementación
1. **Punto 4:** Implementar la lógica de comparación en `ActualizarEmpleado.js`.
2. **Plugins - Core:** Crear la estructura de carpetas `src/infrastructure/plugins/`.
3. **Plugins - UI:** Añadir selector de "Proveedor de Facturación" en Administración.
4. **Plugins - Integración:** Crear el `PluginRegistry` para inyectar el servicio activo en los controladores de Facturación y Gastos.
5. **Validación:** Verificar que al cambiar de "Local" a "SimpleFactura", aparezcan las opciones de sincronización.
