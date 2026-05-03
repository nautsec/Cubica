# Adaptación RCV SII — Importación CSV 27 Columnas

**Fecha:** 3 de mayo de 2026

**Módulo:** Gastos / Compras

**Estándar:** SII Chile

## 📋 Resumen de Cambios

El SII actualizó el formato del Registro de Compras (RCV) de ~9 columnas a **27 columnas**. Se adaptó el flujo de importación de gastos para leer correctamente el formato actual del SII.

## 🔄 Cambios Realizados

### 1. Migración Sequelize (`20260503_000051_adaptar-gastos-rcv-sii-27cols.js`)

Agrega 3 nuevos campos a la tabla `gastos`:

- `fecha_recepcion`: Timestamp con la fecha/hora de recepción del documento en el SII
- `tipo_compra`: VARCHAR(50) — "Del Giro", "Importación", etc.
- `iva_no_recuperable`: INTEGER — Monto de IVA que NO genera crédito fiscal

**Rationale:** El RCV del SII proporciona información granular sobre los tipos de compra e IVA no recuperable, que es crítica para auditoría tributaria.

### 2. Entidad de Dominio (`src/domain/gastos/Gasto.js`)

Se actualizó la clase `Gasto` con los 3 nuevos parámetros en el constructor:

```javascript
constructor({
  // ... campos existentes ...
  fechaRecepcion, // DATE nullable
  tipoCompra, // STRING(50) nullable
  ivaNoRecuperable, // INTEGER, default 0
});
```

**Validación:** Los montos se redondean a enteros (CLP sin decimales), alineado con el estándar SII Chile.

### 3. Modelo Sequelize (`src/infrastructure/database/models/GastoModel.js`)

Se actualizaron las definiciones DataTypes para sincronizar con la migración y la entidad.

### 4. Parser CSV (`src/application/gastos/ImportarComprasCSV.js`)

**Formato ANTERIOR:**

- Esperaba ~9 columnas en orden: RUT, Razón Social, TipoDTE, Folio, Fecha, Neto, IVA, Exento, Total
- Ignoraba fechas complejas y tipo de compra

**Formato NUEVO (27 columnas):**

```
[0]  Nro
[1]  Tipo Compra                    ← NUEVO (Del Giro, Importación, etc.)
[2]  RUT Proveedor
[3]  Razon Social
[4]  Folio
[5]  Fecha Docto
[6]  Fecha Recepcion                ← NUEVO (DD/MM/YYYY HH:MM:SS)
[7]  Fecha Acuse                    ← NUEVO
[8]  Monto Exento
[9]  Monto Neto
[10] Monto IVA Recuperable
[11] Monto Iva No Recuperable       ← NUEVO
[12] Codigo IVA No Rec.
[13] Monto Total
[14-26] ... (campos de Activos Fijos, Impuestos, Tabacos, etc.)
```

**Funciones Nuevas:**

- `_parsearMonto()` — Convierte formato SII (ej. "16.790,00") a integer CLP
- `_parsearFechaHoraSii()` — Convierte "DD/MM/YYYY HH:MM:SS" a ISO 8601

## 🏗️ Arquitectura Hexagonal — Validación

✅ **Respeta el aislamiento de capas:**

- **Dominio (`Gasto.js`):** No importa nada de infraestructura. Lógica pura de validación de montos.
- **Application (`ImportarComprasCSV.js`):** Orquesta el flujo sin conocer detalles de BD.
- **Infrastructure (`SequelizeGastoRepository.js`):** Persiste sin cambios. El método `importarLote()` ya detecta duplicados por `(rutProveedor, tipoDte, folio)`.

✅ **Transaccionalidad:** El repositorio ya usa `findOrCreate()` que es atómico en Sequelize.

## 📊 Ejemplo de Mapeo

**Entrada CSV del SII:**

```
1;Del Giro;78314181-7;ADQUITEL SPA;10;10/04/2026;10/04/2026 12:39:31;;0;16790;3190;;;19980;;;;;0;;;;0;;;;
```

**Salida (objeto Gasto):**

```javascript
{
  rutProveedor: "78314181-7",
  nombreProveedor: "ADQUITEL SPA",
  tipoDte: 33,                    // Default: Factura
  folio: 10,
  fechaEmision: "2026-04-10",
  montoNeto: 16790,
  montoIva: 3190,                 // IVA Recuperable (columna 10)
  montoExento: 0,
  montoTotal: 19980,
  tipoCompra: "Del Giro",         // NEW
  fechaRecepcion: "2026-04-10T12:39:31",  // NEW (ISO 8601)
  ivaNoRecuperable: 0,            // NEW (columna 11 estaba vacía)
  origen: "csv",
  periodoRcv: "202604",
  estadoRcv: "REGISTRO",
}
```

## 🧪 Validaciones Recomendadas

- Parser mapea correctamente compras del SII con 27 columnas
- Montos con formato SII se convierten a enteros CLP
- Fechas se normalizan a ISO 8601
- Campos nulos se manejan correctamente
- Período y origen se asignan según parámetros

## 📝 Próximas Fases (v2.0)

- [ ] Importar campos adicionales: Activos Fijos, IVA Uso Común, Impuestos Especiales
- [ ] Validación de coherencia IVA según tipo de compra
- [ ] Event-Driven Architecture: Publicar evento `CompraCSVImportada` al bus de eventos

## 🔐 Cumplimiento SII

- ✅ **Moneda:** CLP, sin decimales (INTEGER en BD)
- ✅ **Tasa IVA:** Siempre 19% (validada en `ivaConsistente()`)
- ✅ **Formato RUT:** Acepta XX.XXX.XXX-X
- ✅ **Localización:** es-CL en fechas
- ✅ **Nomenclatura:** "Del Giro", "Importación", no anglicismos

## 🚀 Despliegue

1. Ejecutar migración: `npm run migrate`
2. Los gastos existentes heredarán los campos nuevos con valores NULL/0
3. Los nuevos gastos importados desde CSV tendrán todos los campos poblados
