# Diseño Técnico: Validación de Documentos Tributarios (DTE Compliance)

**Fecha:** 2026-05-19
**Estado:** Borrador
**Tema:** Implementación de validaciones exhaustivas para asegurar el cumplimiento con el estándar del SII Chile.

## 1. Contexto y Objetivos
Cúbica ERP genera diversos documentos (Facturas, Boletas, Notas de Crédito). Es crítico asegurar que estos documentos no contengan errores de forma o de cálculo antes de ser emitidos o exportados, evitando rechazos del SII o inconsistencias contables.

**Objetivos:**
- Centralizar la lógica de validación DTE en un servicio reutilizable.
- Garantizar que el RUT, los montos y los campos obligatorios cumplan con la normativa chilena.
- Proporcionar feedback detallado al usuario en caso de errores de validación.

## 2. Arquitectura: `DteValidator`

Se creará un nuevo servicio en `src/infrastructure/services/DteValidator.js` que expondrá un método principal `validar(documento)`.

### 2.1 Reglas de Validación

#### A. Identificación Fiscal (RUT)
- Validación de formato y dígito verificador para Emisor y Receptor.
- El RUT del receptor es obligatorio para Facturas (33) pero opcional para Boletas (39).

#### B. Cálculos Financieros (CLP)
- **Cero Decimales:** Todos los montos deben ser enteros.
- **Ecuación del Total:** `MontoNeto + MontoIva + MontoExento == MontoTotal`.
- **Validación IVA:** El IVA debe corresponder al 19% del Neto (con tolerancia de 1 peso por redondeo).

#### C. Estructura de Datos
- **Emisor:** Debe tener Razón Social, RUT, Giro, Dirección, Comuna y Ciudad (Datos de la Empresa).
- **Detalle:** Cada línea debe tener descripción, cantidad y precio unitario. No se permiten líneas con total negativo.
- **Fechas:** La fecha de emisión no puede ser posterior a la actual (prevención de post-datado inválido).

## 3. Integración en Casos de Uso

Se modificará el método `ejecutar` de los siguientes casos de uso:
- `src/application/facturacion/CrearFactura.js`
- `src/application/boletas/CrearBoleta.js`

**Flujo:**
1. Mapeo de DTO a Entidad de Dominio.
2. Llamada a `DteValidator.validar(entidad)`.
3. Si hay errores, lanzar `DteValidationError` (nueva excepción).
4. Si es válido, proceder a `repo.guardar(entidad)`.

## 4. Plan de Implementación
1. Crear el servicio `DteValidator.js` con los métodos estáticos de validación.
2. Definir la excepción `DteValidationError.js`.
3. Integrar la validación en `CrearFactura`.
4. Integrar la validación en `CrearBoleta`.
5. Actualizar los controladores para capturar `DteValidationError` y mostrar los mensajes de error en la UI.
6. Crear tests unitarios con casos de borde (RUT inválido, error de redondeo, falta de giro).
