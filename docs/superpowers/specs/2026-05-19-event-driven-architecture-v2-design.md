# Diseño Técnico: Arquitectura Orientada a Eventos v2.0 y Atomicidad

**Fecha:** 2026-05-19
**Estado:** Borrador
**Tema:** Refactorización de acoplamiento directo a patrones Pub/Sub y solución de atomicidad en repositorios.

## 1. Contexto y Objetivos
El sistema actual presenta acoplamiento directo entre módulos (ej: Gastos llamando a Inventario). Esto dificulta el mantenimiento, el testing y reduce la modularidad. Además, existen procesos secuenciales que no garantizan la integridad de los datos (atomicidad).

**Objetivos:**
- Implementar desacoplamiento total mediante el `EventBus` existente.
- Asegurar la atomicidad en operaciones críticas mediante transacciones Sequelize.
- Centralizar la lógica de efectos secundarios en suscriptores especializados.

## 2. Arquitectura Propuesta

### 2.1 Flujo de Eventos
Se migrarán los flujos orquestados manualmente a un modelo reactivo:

| Acción (Caso de Uso) | Evento Emitido | Suscriptor(es) | Reacción (Efecto Secundario) |
| :--- | :--- | :--- | :--- |
| `CambiarEstadoOrdenCompra` | `ORDEN_COMPRA_RECIBIDA` | `InventorySubscribers` | Registra entrada de stock por cada ítem. |
| | | `ExpenseSubscribers` | Crea un Gasto automático asociado a la OC. |
| `CrearGasto` | `GASTO_REGISTRADO` | `ProjectSubscribers` | Actualiza costo real del proyecto vinculado. |
| | | `AccountingSubscribers` | Genera asiento contable (Existente). |

### 2.2 Nuevos Suscriptores
Se crearán los siguientes archivos en `src/infrastructure/events/`:
- `InventorySubscribers.js`: Maneja lógica de stock reactiva.
- `ExpenseSubscribers.js`: Maneja creación de gastos automáticos desde OCs.
- `ProjectSubscribers.js`: Maneja actualización de presupuestos y costos.

## 3. Atomicidad (Unit of Work Lite)
Para garantizar que múltiples operaciones en la base de datos se completen o fallen juntas, se implementará el paso opcional de transacciones a través de la capa de aplicación hacia la infraestructura.

**Patrón de implementación:**
1. El caso de uso inicia una transacción usando el `connection` de Sequelize.
2. Los métodos de repositorio (`guardar`, `eliminar`, etc.) aceptarán un objeto `options` que puede incluir la `transaction`.
3. Si ocurre un error, el caso de uso realiza `rollback`.

## 4. Cambios en Código (Ejemplos)

### 4.1 Caso de Uso Desacoplado
```javascript
// src/application/gastos/CambiarEstadoOrdenCompra.js
async ejecutar(id, nuevoEstado) {
  const orden = await this.ordenRepo.buscarPorId(id);
  // ... validaciones ...
  await this.ordenRepo.guardar(orden);
  
  if (nuevoEstado === 'recibida') {
    await eventBus.publish('ORDEN_COMPRA_RECIBIDA', orden);
  }
}
```

### 4.2 Repositorio Atómico
```javascript
// src/infrastructure/repositories/SequelizeProductoRepository.js
async guardar(producto, { transaction } = {}) {
  const model = await ProductoModel.findByPk(producto.id);
  // ... mapeo ...
  await model.save({ transaction });
}
```

## 5. Plan de Validación
- **Tests de Integración:** Verificar que al recibir una OC, se cree un gasto y se aumente el stock.
- **Test de Atomicidad:** Forzar un error en el registro de movimiento de stock y verificar que el stock del producto NO se haya actualizado (rollback).
- **Verificación de Logs:** Confirmar en consola la publicación y recepción de eventos mediante los logs del `EventBus`.

## 6. Próximos Pasos
1. Refactorizar `CambiarEstadoOrdenCompra` y emitir evento.
2. Implementar `InventorySubscribers.js` y `ExpenseSubscribers.js`.
3. Modificar repositorios base para soportar transacciones.
4. Repetir el patrón para el módulo de Proyectos.
