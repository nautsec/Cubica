# Diseño Técnico: Consolidación Bancaria Automática (Smart Matching v2.0)

**Fecha:** 2026-05-19
**Estado:** Borrador
**Tema:** Automatización de la conciliación bancaria con trazabilidad y marcado de sistema.

## 1. Contexto y Objetivos
Actualmente, la conciliación bancaria requiere que el usuario busque y vincule manualmente cada movimiento. El sistema ya posee un algoritmo de sugerencias que clasificamos por confianza. El objetivo es que el sistema ejecute estas vinculaciones de forma autónoma cuando la certeza es alta.

**Objetivos:**
- Reducir la carga operativa mediante conciliación automática "mixta" (RUT y Nombre).
- Implementar trazabilidad en base de datos para distinguir entre procesos manuales y automáticos.
- Mantener la integridad evitando conciliaciones ambiguas.

## 2. Cambios en el Modelo de Datos

### 2.1 Tabla `movimientos_bancarios`
Se agregarán los siguientes campos mediante una migración:
- `metodo_conciliacion`: `VARCHAR(20)` (Valores: `manual`, `auto_rut`, `auto_nombre`).
- `conciliado_por`: `VARCHAR(50)` (Valor por defecto: `sistema` para procesos automáticos).
- `fecha_conciliacion`: `TIMESTAMP`.

## 3. Lógica de Negocio: `AutoConciliarMovimientos`

### 3.1 Criterios de Selección
El proceso solo actuará sobre movimientos con `conciliado = false`.

1. **Match por RUT (Alta Confianza - [A]):**
   - Si `ObtenerSugerenciasConciliacion` retorna exactamente **una** factura o gasto con `nivel = 3`.
   - Acción: Conciliar automáticamente con `metodo_conciliacion = 'auto_rut'`.

2. **Match por Nombre (Media-Alta Confianza - [A]):**
   - Si no hay match por RUT, y existe exactamente **una** sugerencia con `nivel = 2`.
   - Acción: Conciliar automáticamente con `metodo_conciliacion = 'auto_nombre'`.

3. **Ambigüedad (Protección):**
   - Si existen dos o más sugerencias con el mismo nivel de confianza para el mismo monto, el sistema omitirá el movimiento para revisión manual.

### 3.2 Disparadores (Triggers)
La conciliación automática se ejecutará en dos momentos:
- Al finalizar la importación de una cartola (`ImportarCartolaBCI`).
- Bajo demanda mediante un botón "Ejecutar Conciliación Inteligente" en la UI.

## 4. Cambios en la Interfaz (UI)
- En la tabla de movimientos bancarios, se añadirá una columna o indicador visual "Origen".
- Los movimientos automáticos mostrarán un badge `[A]` (Auto).
- Los movimientos manuales mostrarán un badge `[M]` (Manual).

## 5. Plan de Implementación
1. Crear migración para nuevos campos en `movimientos_bancarios`.
2. Actualizar el dominio `MovimientoBancario` y el repositorio Sequelize.
3. Crear el caso de uso `AutoConciliarMovimientos`.
4. Integrar el caso de uso en `ImportarCartolaBCI`.
5. Actualizar la vista EJS para mostrar los nuevos indicadores.
