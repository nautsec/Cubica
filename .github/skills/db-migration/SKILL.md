---
name: db-migration
description: "Crear, aplicar y revertir migraciones Sequelize en Cúbica ERP. Usar cuando: añadir una tabla nueva, modificar columnas existentes, crear índices, agregar constraints, renombrar campos, o coordinar cambios de schema entre módulos (facturación, contabilidad, clientes). Genera el archivo de migración, lo registra, verifica integridad y documenta el rollback."
argument-hint: "Describe el cambio de schema (ej. 'agregar tabla cuentas contables', 'añadir columna rfc a clientes')"
---

# DB Migration — Sequelize (Cúbica ERP)

## Cuándo usar este skill

- Crear una tabla nueva para un módulo (contabilidad, clientes, inventario…)
- Agregar / renombrar / eliminar columnas en tablas existentes
- Crear índices o constraints (unique, foreign key)
- Sincronizar un `Model` Sequelize con un cambio real de schema
- Revertir (`down`) una migración aplicada incorrectamente

## Estructura de archivos de migración

```
src/infrastructure/database/
├── connection.js                  # Instancia Sequelize compartida
├── models/                        # Modelos Sequelize (define la forma actual)
│   └── <Entidad>Model.js
└── migrations/                    # Una migración por cambio de schema
    └── YYYYMMDD_HHMMSS_<descripcion>.js
```

> Las migraciones viven en `src/infrastructure/database/migrations/`. Créala si no existe.

## Procedimiento

### 1. Entender el cambio

Antes de escribir código, leer:
- El `Model` Sequelize afectado (en `src/infrastructure/database/models/`)
- La entidad de dominio correspondiente (en `src/domain/`)
- El estado actual de la tabla (`\dt` en psql o via Sequelize CLI si está configurado)

### 2. Generar el archivo de migración

Nombre del archivo: `YYYYMMDD_HHMMSS_<descripción-en-kebab-case>.js`  
Usar la [plantilla de migración](./assets/migration.template.js) como base.

Reglas del archivo:
- **ESM**: `export const up` y `export const down` (no `module.exports`)
- Siempre implementar `down` con la operación inversa
- Usar `queryInterface` (no el modelo Sequelize) para máximo control
- Para tablas nuevas: `createTable` en `up`, `dropTable` en `down`
- Para columnas: `addColumn` en `up`, `removeColumn` en `down`
- Para índices: `addIndex` en `up`, `removeIndex` en `down`

### 3. Actualizar el Modelo Sequelize

Después de crear la migración, sincronizar el `Model` en `models/<Entidad>Model.js` para reflejar el nuevo schema. El modelo debe ser siempre el espejo del estado actual de la tabla.

### 4. Verificar integridad

Antes de aplicar la migración, revisar:

| Check | Descripción |
|---|---|
| `down` implementado | La migración es reversible |
| Tipos de dato | Compatibles con PostgreSQL — ver [referencia de tipos](./references/sequelize-types.md) |
| `allowNull` coherente | Los datos existentes no violarán el nuevo constraint |
| Foreign keys | La tabla referenciada ya existe antes de esta migración |
| Transacción | Usar `transaction` si la migración toca múltiples tablas |

### 5. Aplicar

```bash
# Opción A — Sequelize CLI (si está configurado)
npx sequelize-cli db:migrate

# Opción B — Script manual (patrón del proyecto)
node src/infrastructure/database/migrations/run.js up

# Opción C — sync puntual solo para desarrollo
# En connection.js, temporalmente: sequelize.sync({ alter: true })
# ⚠️  NUNCA usar sync({ force: true }) en producción
```

### 6. Verificar en DB

```sql
-- Confirmar que la tabla/columna existe
\d <nombre_tabla>

-- Confirmar que los datos existentes no se corrompieron
SELECT COUNT(*) FROM <nombre_tabla>;
```

### 7. Rollback (si algo falla)

```bash
npx sequelize-cli db:migrate:undo       # revierte la última
npx sequelize-cli db:migrate:undo:all   # revierte todas (⚠️ destructivo)
```

Si se usa script manual, ejecutar la función `down` de la migración afectada.

## Patrones comunes

### Tabla nueva
```js
// up
await queryInterface.createTable('nombre_tabla', { ... });
// down
await queryInterface.dropTable('nombre_tabla');
```

### Columna nueva con valor por defecto (tabla con datos existentes)
```js
// up
await queryInterface.addColumn('tabla', 'nueva_columna', {
  type: DataTypes.STRING,
  allowNull: false,
  defaultValue: 'valor_por_defecto',  // ← obligatorio si hay filas
});
// down
await queryInterface.removeColumn('tabla', 'nueva_columna');
```

### Índice único
```js
// up
await queryInterface.addIndex('tabla', ['columna'], { unique: true, name: 'idx_tabla_columna' });
// down
await queryInterface.removeIndex('tabla', 'idx_tabla_columna');
```

## Restricciones del proyecto

- **Nunca** usar `sequelize.sync({ force: true })` fuera de entornos de test
- **Nunca** `require()` — solo `import/export` ESM
- **Nunca** modificar una migración ya aplicada; crear una nueva migración correctiva
- Los modelos en `models/` siempre deben reflejar el estado actual tras la migración
