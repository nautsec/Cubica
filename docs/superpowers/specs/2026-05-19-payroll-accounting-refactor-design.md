# Diseño Técnico: Refactorización de Centralización Contable de Remuneraciones

**Fecha:** 2026-05-19
**Estado:** Borrador
**Tema:** Migración de registro contable simplificado a un modelo de devengado en dos etapas (Centralización y Pago).

## 1. Contexto y Objetivos
Actualmente, el sistema registra el gasto de remuneraciones solo en el momento del pago y de forma neta. Esto no cumple con el principio de devengado, donde el gasto debe reconocerse en el mes que corresponde, independiente de su fecha de pago.

**Objetivos:**
- Registrar el gasto bruto total del empleado.
- Separar las obligaciones previsionales (AFP/Salud) en cuentas de pasivo.
- Permitir la trazabilidad del pago de sueldos contra el pasivo devengado.

## 2. Flujo Contable Propuesto

### Etapa 1: Centralización (Evento: `LIQUIDACION_GENERADA`)
Este asiento reconoce el compromiso de la empresa.
- **DEBE (Gastos):**
    - `5.2.01.001` Sueldos y Salarios (Monto Bruto / Haberes Totales)
- **HABER (Pasivos):**
    - `2.1.03.001` Sueldos por Pagar (Monto Líquido)
    - `2.1.03.003` Cotizaciones Previsionales por Pagar (AFP + Salud + Otros descuentos)
    - `2.1.02.004` Impuesto Único Trabajadores (Si aplica)

### Etapa 2: Pago (Evento: `LIQUIDACION_PAGADA`)
Este asiento liquida la deuda con el empleado.
- **DEBE (Pasivo):**
    - `2.1.03.001` Sueldos por Pagar (Monto Líquido)
- **HABER (Activo):**
    - `1.1.01.*` Caja o Banco

## 3. Cambios en Infraestructura

### 3.1 `AccountingSubscribers.js`
- Se modificará el suscriptor de `LIQUIDACION_PAGADA` para que solo realice el asiento de la Etapa 2.
- Se añadirá un nuevo suscriptor para `LIQUIDACION_GENERADA` que realice el asiento de la Etapa 1.

## 4. Lógica de Cuadratura
El asiento de centralización debe cuadrar perfectamente:
`Total Haberes = Monto Líquido + AFP + Salud + Impuesto + Otros Descuentos`.
Se usará `Math.round()` en cada línea para evitar diferencias por decimales en CLP.

## 5. Plan de Implementación
1. Actualizar `AccountingSubscribers.js` con las nuevas cuentas y lógica de eventos.
2. Asegurar que `GenerarLiquidacion.js` publique correctamente el evento `LIQUIDACION_GENERADA` con todos los montos desglosados.
3. Validar con un test de integración que al generar una liquidación de $1.000.000 bruto, se creen los pasivos correspondientes.
