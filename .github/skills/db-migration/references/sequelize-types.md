# Referencia de tipos de dato Sequelize → PostgreSQL

Guía rápida para elegir el tipo correcto al escribir migraciones en Cúbica ERP.

## Tipos más usados

| Sequelize `DataTypes.*` | PostgreSQL real | Cuándo usarlo |
|---|---|---|
| `INTEGER` | `integer` | IDs, contadores, cantidades enteras |
| `BIGINT` | `bigint` | IDs de tablas muy grandes (> 2 mil millones de filas) |
| `FLOAT` | `float8` (double precision) | Valores numéricos con decimales — **evitar para dinero** |
| `DECIMAL(p, s)` | `numeric(p, s)` | **Montos monetarios** — usa `DECIMAL(14, 2)` |
| `STRING(n)` | `varchar(n)` | Texto corto con límite conocido (código, RFC, teléfono) |
| `TEXT` | `text` | Texto largo sin límite (descripción, notas, JSON como string) |
| `BOOLEAN` | `boolean` | Flags: activo, habilitado, pagado |
| `DATE` | `timestamp with time zone` | Fechas con hora (created_at, updated_at) |
| `DATEONLY` | `date` | Solo fecha, sin hora (fecha_emision, fecha_vencimiento) |
| `JSONB` | `jsonb` | Arrays o objetos embebidos (items de factura, metadata) |
| `UUID` | `uuid` | IDs no secuenciales — usar `UUIDV4` como defaultValue |
| `ENUM(...)` | `CREATE TYPE enum_...` | Listas cerradas de valores (estado, tipo de cuenta) |
| `ARRAY(DataTypes.X)` | `X[]` | Arrays nativos de PostgreSQL (alternativa a JSONB para listas simples) |

## Reglas de negocio para tipos monetarios

```js
// ✅ Correcto para montos
monto: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 }

// ❌ Evitar para dinero (imprecisión de punto flotante)
monto: { type: DataTypes.FLOAT }
```

## ENUMs en PostgreSQL

Sequelize crea el tipo automáticamente con `createTable`, pero al hacer `dropTable` **el tipo ENUM queda huérfano**. Limpiar en `down`:

```js
export const down = async (queryInterface) => {
  await queryInterface.dropTable('mi_tabla');
  // Eliminar el tipo ENUM manualmente:
  await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_mi_tabla_estado";');
};
```

## Foreign Keys

```js
cuenta_id: {
  type: DataTypes.INTEGER,
  allowNull: false,
  references: { model: 'cuentas', key: 'id' },
  onUpdate: 'CASCADE',
  onDelete: 'RESTRICT',   // Preferir RESTRICT sobre CASCADE para datos financieros
}
```

## Timestamps estándar (underscored: true)

Todos los modelos del proyecto usan `timestamps: true, underscored: true`. Las columnas en DB son:

```
created_at   TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW
updated_at   TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW
```

En la migración, declararlas explícitamente:

```js
created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
```
