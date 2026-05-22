# Guía de Creación de Plantillas Excel (XLSX) — Carbone.io

Cúbica ERP utiliza el motor **Carbone.io** para la generación de reportes en Excel. Este sistema permite inyectar datos JSON directamente en archivos `.xlsx` reales, manteniendo el diseño, fórmulas y estilos corporativos.

## 1. Ubicación de las Plantillas
Todas las plantillas deben guardarse en la carpeta:
`src/infrastructure/templates/xlsx/`

Los nombres de los archivos deben coincidir con los definidos en el código (ej: `facturas.xlsx`, `gastos.xlsx`, `inventario.xlsx`).

---

## 2. Sintaxis Básica de Marcadores
Carbone busca etiquetas encerradas entre llaves `{ }` dentro de las celdas del Excel.

### Valores Simples
Si quieres mostrar el nombre de la empresa o el periodo del reporte:
*   `{empresa.nombre}`: Muestra el nombre de la empresa.
*   `{periodo}`: Muestra el mes/año del reporte.

### Listas y Tablas (Bucles)
Para generar una tabla con múltiples filas (ej. lista de facturas), debes usar un marcador en la primera celda de la fila que quieres repetir:

1.  **Inicio de Bucle**: `{d[i].propiedad}`
    *   La `[i]` le indica a Carbone que debe repetir esa fila por cada elemento en el array de datos.
2.  **Ejemplo para Facturas**:
    *   Celda A2: `{facturas[i].numero}`
    *   Celda B2: `{facturas[i].cliente}`
    *   Celda C2: `{facturas[i].total}`

Carbone automáticamente duplicará la fila 2 para cada factura en la lista.

---

## 3. Estructura de Datos por Reporte

A continuación se detalla qué datos recibe cada plantilla para que puedas crear los marcadores correctos:

### A. Reporte de Facturas (`facturas.xlsx`)
*   `{empresa.nombre}`, `{empresa.rut}`, `{empresa.direccion}`
*   `{periodo}` (ej: "5/2026")
*   Array `facturas`:
    *   `{facturas[i].numero}`
    *   `{facturas[i].cliente}`
    *   `{facturas[i].emision}`
    *   `{facturas[i].vencimiento}`
    *   `{facturas[i].total}`
    *   `{facturas[i].estado}`
    *   `{facturas[i].folioDte}`

### B. Reporte de Inventario (`inventario.xlsx`)
*   `{empresa.nombre}`
*   `{fecha}` (Fecha de generación)
*   `{resumen.totalProductos}`, `{resumen.valorTotalStock}`
*   Array `productos`:
    *   `{productos[i].codigo}`
    *   `{productos[i].nombre}`
    *   `{productos[i].categoria}`
    *   `{productos[i].stock}`
    *   `{productos[i].precioCompra}`
    *   `{productos[i].valorTotal}`

### C. Libro Diario (`libro-diario.xlsx`)
*   Array `asientos`:
    *   `{asientos[i].numero}`
    *   `{asientos[i].fecha}`
    *   `{asientos[i].concepto}`
    *   `{asientos[i].totalDebe}`
    *   `{asientos[i].totalHaber}`

---

## 4. Tips de Diseño
1.  **Formato de Celdas**: Aplica negritas, colores de fondo y bordes en la plantilla. Carbone los respetará.
2.  **Formatos Numéricos**: Define la celda en Excel como "Moneda" o "Contabilidad" (CLP). Aunque el dato inyectado sea un número puro, Excel le dará el formato correcto al abrirse.
3.  **Logos**: Puedes incluir el logo de la empresa directamente en el archivo `.xlsx` (en la cabecera) y este se mantendrá en cada exportación.
4.  **Fórmulas**: Puedes incluir fórmulas (ej: `=SUMA(C2:C10)`) al final de tu tabla. Carbone intentará ajustar los rangos de las fórmulas automáticamente si la tabla crece.

---
*Para más información sobre funciones avanzadas (filtros, condicionales, formateadores), consulta la documentación oficial de [Carbone.io](https://carbone.io/documentation.html).*
