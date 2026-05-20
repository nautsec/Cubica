# Diseño Técnico: Automatización Legal de Remuneraciones (Gratificación y AFC)

**Fecha:** 2026-05-19
**Estado:** Borrador
**Tema:** Implementación de cálculos automáticos para Gratificación Legal (Art. 50) y Seguro de Cesantía (AFC) según normativa chilena.

## 1. Contexto y Objetivos
Actualmente, los cálculos de gratificación y seguro de cesantía en Cúbica ERP son manuales. Esto aumenta el riesgo de errores en el cumplimiento de la normativa de la Dirección del Trabajo (DT).

**Objetivos:**
- Automatizar el cálculo de la Gratificación Legal (25% con tope 4.75 IMM).
- Implementar el descuento y aporte patronal de AFC según el tipo de contrato.
- Asegurar que el sueldo líquido final cumpla con las leyes vigentes.

## 2. Definición de Constantes Legales (v2026)
Se centralizarán estos valores para facilitar futuras actualizaciones:
- `SUELDO_MINIMO_LEGAL (IMM)`: $500.000 CLP.
- `TOPE_GRATIFICACION_ANUAL`: `4.75 * IMM`.
- `TOPE_GRATIFICACION_MENSUAL`: `TOPE_GRATIFICACION_ANUAL / 12` (~$197.917).

## 3. Lógica de Cálculo Propuesta

### 3.1 Gratificación Legal (Art. 50)
Se calculará automáticamente en `Liquidacion.js`:
1. `baseGratificacion = sueldoProporcional + montoHorasExtra + bonoProduccion`.
2. `montoGratificacion = MIN(baseGratificacion * 0.25, TOPE_GRATIFICACION_MENSUAL)`.

### 3.2 Seguro de Cesantía (AFC)
Dependerá del campo `tipoContrato` de la entidad `Empleado`:
- **Indefinido:** 
    - Descuento Empleado: `SueldoImponible * 0.006` (0.6%).
    - Aporte Empleador: `SueldoImponible * 0.024` (2.4%).
- **Plazo Fijo / Obra:**
    - Descuento Empleado: $0.
    - Aporte Empleador: `SueldoImponible * 0.030` (3.0%).

## 4. Cambios en el Modelo de Datos
Se añadirán campos a la tabla `liquidaciones` para trazabilidad:
- `monto_gratificacion`: `INTEGER`.
- `monto_afc_empleado`: `INTEGER`.
- `monto_afc_empleador`: `INTEGER`.

## 5. Integración en el Dominio (`Liquidacion.recalcular`)
El método `recalcular()` se actualizará para seguir este orden:
1. Calcular haberes base.
2. Calcular **Gratificación**.
3. Sumar `sueldoImponible` (incluye Gratificación).
4. Calcular **Descuentos** (AFP, Salud, **AFC**, Impuesto).
5. Calcular totales y Líquido.

## 6. Plan de Implementación
1. Actualizar la entidad `Liquidacion.js` con las nuevas fórmulas y constantes.
2. Crear migración para las nuevas columnas de la tabla `liquidaciones`.
3. Modificar `GenerarLiquidacion.js` para pasar el `tipoContrato` necesario para la AFC.
4. Actualizar las vistas EJS para mostrar la Gratificación y el Seguro de Cesantía de forma explícita.
5. Validar con tests unitarios comparando contra simuladores de sueldos oficiales (Previred).
