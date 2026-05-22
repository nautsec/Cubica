# Guía de Creación de Plantillas EJS — Cúbica ERP

Las vistas de Cúbica ERP utilizan el motor de plantillas **EJS (Embedded JavaScript)**. Este sistema permite mezclar HTML estándar con lógica de programación (JavaScript) para renderizar datos dinámicos provenientes del servidor.

## 1. Sintaxis Básica de Etiquetas EJS

| Etiqueta | Función | Ejemplo |
| :--- | :--- | :--- |
| `<%= ... %>` | Escapa HTML (Seguro) | `<p><%= usuario.nombre %></p>` |
| `<%- ... %>` | Sin escapar (Renderiza HTML/Inclusiones) | `<%- include('archivo') %>` |
| `<% ... %>` | Lógica pura (if, for, variables) | `<% if (activo) { %> ... <% } %>` |
| `<%# ... %>` | Comentarios (no se ven en el navegador) | `<%# Esto es un comentario %>` |

---

## 2. Estructura Estándar de una Página
Para mantener la consistencia visual, todas las páginas nuevas deben seguir este esquema de layout:

```html
<%- include('../partials/head') %>

<body class="app">
    <%- include('../partials/sidebar') %>
    <div class="app__main">
        <%- include('../partials/topbar') %>
        <main class="app__content">
            
            <div class="page-header">
                <div>
                    <h1 class="page-header__title"><%= title %></h1>
                    <span class="page-header__subtitle">Subtítulo descriptivo aquí</span>
                </div>
            </div>

            <!-- Contenido de la página aquí -->

        </main>
    </div>
</body>
</html>
```

---

## 3. Ayudantes Globales (Global Helpers)
El sistema inyecta automáticamente funciones útiles que puedes usar en cualquier vista:

*   **`formatCurrency(valor)`**: Formatea un número a moneda chilena (ej: `$1.500`).
    *   Uso: `<%= formatCurrency(factura.total) %>`
*   **`formatDate(fecha)`**: Formatea una fecha ISO a estándar chileno (`DD-MM-YYYY`).
    *   Uso: `<%= formatDate(factura.fechaEmision) %>`
*   **`locals.usuario`**: Objeto con los datos del usuario logueado.
    *   `usuario.nombre`, `usuario.email`, `usuario.esSuperAdmin`
    *   `usuario.permisos`: Array de strings para validación granular.

---

## 4. Control de Acceso en la Vista (RBAC)
Para ocultar botones o secciones basadas en permisos, usa el array `permisos`:

```html
<% if (locals.usuario?.permisos?.includes('ventas:gestionar')) { %>
    <button class="btn btn--primary">Crear Factura</button>
<% } %>
```

---

## 5. Metodología Visual: BEM
Cúbica ERP utiliza **BEM (Block Element Modifier)** para el CSS. Intenta usar las clases existentes en `components.css`:

*   **Contenedores**: `.card`, `.table-card`, `.section`
*   **Tablas**: `.data-table`, `.data-table__row`, `.data-table__td`
*   **Botones**: `.btn`, `.btn--primary`, `.btn--ghost`, `.btn-icon`
*   **Estados**: `.status-badge`, `.status-badge--pagado`, `.status-badge--anulado`

---

## 6. Lógica Común: Bucles (Tablas)
Para mostrar listas de datos en una tabla:

```html
<table class="data-table">
    <tbody>
        <% if (items.length === 0) { %>
            <tr><td colspan="3" class="data-table__empty">No hay datos.</td></tr>
        <% } else { %>
            <% items.forEach(item => { %>
                <tr class="data-table__row">
                    <td><%= item.nombre %></td>
                    <td><%= formatCurrency(item.precio) %></td>
                    <td>
                        <a href="/modulo/<%= item.id %>" class="btn-icon">Ver</a>
                    </td>
                </tr>
            <% }) %>
        <% } %>
    </tbody>
</table>
```

---
*Para más detalles sobre los componentes disponibles, revisa `public/css/components.css`.*
