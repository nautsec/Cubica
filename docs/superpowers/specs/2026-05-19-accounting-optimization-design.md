# Diseño Técnico: Optimización de Reportes Contables (Escalabilidad v1.0)

**Fecha:** 2026-05-19
**Estado:** Borrador
**Tema:** Migración de lógica de filtrado y agregación desde la capa de aplicación (Node.js) hacia la capa de infraestructura (SQL/PostgreSQL).

## 1. Contexto y Objetivos
Los reportes contables actuales (IVA, Libro Mayor, Balances) recuperan colecciones completas de datos desde la base de datos para filtrarlos en memoria. Esto genera latencia y alto consumo de RAM a medida que aumenta el volumen transaccional.

**Objetivos:**
- Implementar filtrado por rango de fechas y periodos directamente en SQL.
- Reducir el tráfico de datos entre la base de datos y la aplicación.
- Mejorar el tiempo de respuesta de los reportes financieros.

## 2. Cambios en Repositorios

### 2.1 `SequelizeFacturaRepository.js`
- **Modificación:** Actualizar el método `listar(filtros)` para soportar:
  - `fechaInicio` y `fechaFin`.
  - Exclusión de estados específicos (ej: `estado != 'anulado'`).
- **Impacto:** `ObtenerDeclaracionIVA` dejará de descargar facturas de años anteriores.

### 2.2 `SequelizeAsientoRepository.js`
- **Modificación en `obtenerMovimientosPorCuenta`:** Añadir parámetros opcionales `fechaInicio` y `fechaFin`.
- **Impacto:** El Libro Mayor podrá consultarse por periodos específicos, cargando solo los movimientos relevantes.
- **Modificación en `obtenerSaldosPorCuenta`:** Asegurar que el filtrado por `periodo` use correctamente los índices de la base de datos.

## 3. Cambios en Casos de Uso

### 3.1 `ObtenerDeclaracionIVA.js`
- Se eliminará el filtro manual `.filter()` sobre la lista de facturas.
- Se pasará el rango de fechas (`inicioMes`, `finMes`) directamente al repositorio.

### 3.2 `ObtenerLibroMayor.js`
- Se actualizará para aceptar `periodo` o `rango de fechas` como entrada.
- Se calculará el **"Saldo Inicial"** (movimientos anteriores al rango) mediante una consulta de agregación `SUM()` para que el saldo acumulado sea correcto.

## 4. Plan de Implementación
1. Modificar `SequelizeFacturaRepository` para incluir filtros de fecha.
2. Refactorizar `ObtenerDeclaracionIVA` para usar los nuevos filtros.
3. Modificar `SequelizeAsientoRepository` para permitir rangos en el Libro Mayor.
4. Implementar el cálculo de Saldo Inicial en `ObtenerLibroMayor`.
5. Validar con un test de carga simulado (opcional) o verificación de queries SQL generadas.
