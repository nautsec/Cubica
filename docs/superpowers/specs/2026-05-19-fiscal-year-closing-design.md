# Diseño Técnico: Automatización de Cierre de Ejercicio Fiscal (v1.0)

**Fecha:** 2026-05-19
**Estado:** Borrador
**Tema:** Implementación de un proceso automatizado para saldar cuentas de resultados y transferir la utilidad/pérdida al patrimonio.

## 1. Contexto y Objetivos
Al finalizar un periodo contable (normalmente el año calendario), las cuentas de resultados (Ingresos, Costos, Gastos) deben quedar con saldo cero para iniciar el siguiente periodo. La diferencia neta se transfiere a las cuentas de patrimonio.

**Objetivos:**
- Automatizar la creación del "Asiento de Cierre".
- Garantizar que el balance general post-cierre cumpla la ecuación `Activo = Pasivo + Patrimonio`.
- Facilitar la apertura del nuevo año fiscal con saldos de resultados en cero.

## 2. Lógica del Proceso: `CerrarEjercicioFiscal`

El caso de uso realizará los siguientes pasos:

### 2.1 Identificación de Saldos
1. Obtener todos los saldos de las cuentas de tipo `ingreso`, `costo` y `gasto` del periodo seleccionado.
2. Calcular la utilidad o pérdida neta (`Ingresos - Costos - Gastos`).

### 2.2 Generación del Asiento de Cierre (Tipo: 'cierre')
Se creará un único asiento masivo con las siguientes reglas:
- **Para Ingresos:** Si tienen saldo acreedor, se hace un **DEBE** por el total del saldo.
- **Para Costos/Gastos:** Si tienen saldo deudor, se hace un **HABER** por el total del saldo.
- **Cuenta de Cuadratura (Patrimonio):**
    - Si el resultado es positivo (Utilidad): Se hace un **HABER** en la cuenta `3.2.01.001` (Utilidad del Ejercicio).
    - Si el resultado es negativo (Pérdida): Se hace un **DEBE** en la cuenta `3.2.02.001` (Pérdida del Ejercicio).

## 3. Salvaguardas y Seguridad
- **Validación de Cuadratura:** El sistema no permitirá el cierre si el Balance de Comprobación previo no está cuadrado.
- **Bloqueo de Periodo:** Una vez generado el asiento de cierre, el sistema marcará el periodo como "CERRADO", impidiendo la creación de nuevos asientos manuales en esa fecha.
- **Idempotencia:** No se permitirá generar más de un asiento de cierre para el mismo periodo.

## 4. Cambios en la Interfaz (UI)
- Nueva sección en Contabilidad: **"Cierre de Ejercicio"**.
- Selector de Año/Periodo.
- Botón: "Previsualizar Cierre" (muestra los montos antes de confirmar).
- Botón: "Ejecutar Cierre Fiscal".

## 5. Plan de Implementación
1. Crear el caso de uso `CerrarEjercicioFiscal.js`.
2. Actualizar `AsientoContable.js` para soportar validaciones específicas de cierre.
3. Implementar la vista de previsualización y ejecución en el controlador.
4. Crear tests de integración que verifiquen que, tras el cierre, el Libro Mayor de las cuentas 4 y 5 es cero.
