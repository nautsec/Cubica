---
name: nodejs-frontend-audit-ssr
description: Guía de auditoría para capas de presentación en aplicaciones Node.js usando EJS, CSS puro y Vanilla JS (ESM).
version: 2.0.0
---

# Auditoría Frontend SSR — Node.js / EJS / CSS BEM / Vanilla JS ESM6

Skill para revisar y corregir la capa de presentación de aplicaciones Express con renderizado del lado del servidor. Cubre plantillas EJS, estilos CSS y scripts de cliente ESM6.

## Alcance

| Capa | Tecnología | Archivos |
|---|---|---|
| Plantillas | EJS (Embedded JavaScript) | `src/interface/views/**/*.ejs` |
| Estilos | CSS3 con Custom Properties + BEM | `public/css/**/*.css` |
| Scripts cliente | Vanilla JavaScript ESM6 | `public/js/**/*.js` |

---

## Metodología — paso a paso

### Paso 1 — Inventario inicial

Antes de editar cualquier archivo:

```
grep_search "<%- "          → detectar candidatos a XSS
grep_search "innerHTML"     → detectar inyección HTML en JS cliente
grep_search "var "          → detectar variables globales (debe ser const/let)
grep_search "function "     → detectar funciones globales en <script> inline
grep_search "0\.16"         → detectar IVA incorrecto (debe ser 0.19)
grep_search "es-MX"         → detectar locale incorrecto (debe ser es-CL)
grep_search "\.style\."     → detectar manipulación directa de estilos (prefer classList)
```

Registra cada hallazgo como un ítem del todo-list con severidad antes de corregir.

### Paso 2 — Auditar plantillas EJS

Lee cada vista e identifica:

#### ❌ Lógica de negocio en EJS (PROHIBIDO)

```ejs
<%# MAL — cálculo dentro de la plantilla %>
<td><%= (item.precio * item.cantidad * 1.19).toFixed(0) %></td>

<%# MAL — consulta implícita en la vista %>
<% const total = facturas.reduce((s, f) => s + f.calcularTotal(), 0) %>
```

```ejs
<%# BIEN — el controlador pasa la variable lista para mostrar %>
<td><%= item.totalCLP %></td>
<td><%= totalFormateado %></td>
```

**Acción**: mover el cálculo al controlador o use case, pasar solo la variable final a la vista.

#### ❌ XSS — uso de `<%-`

```ejs
<%# MAL — renderiza HTML sin escapar (XSS si datos del usuario) %>
<%- descripcion %>
<%- nombreCliente %>
```

```ejs
<%# BIEN — escapa HTML automáticamente %>
<%= descripcion %>
<%= nombreCliente %>
```

**Excepción legítima de `<%-`**: solo para `include()` de partials propios del proyecto.
```ejs
<%- include('../partials/sidebar') %>   <%# correcto %>
```

#### ❌ Componentes repetidos sin partial

Si el mismo bloque HTML aparece en más de 2 vistas, debe convertirse en partial:
```
src/interface/views/partials/card-resumen.ejs
src/interface/views/partials/tabla-documentos.ejs
```

### Paso 3 — Auditar scripts JS cliente

#### ❌ Variables y funciones globales en `<script>` inline

```html
<!-- MAL — función en scope global, puede colisionar -->
<script>
  function syncCliente(id) { ... }
  document.getElementById('cliente').addEventListener('change', syncCliente);
</script>
```

```html
<!-- BIEN — IIFE o módulo ESM -->
<script type="module">
  const syncCliente = (id) => { ... };
  document.getElementById('cliente')?.addEventListener('change', () => syncCliente(id));
</script>
```

O mejor aún, mover a `public/js/<modulo>/crear.js` y cargarlo con `<script type="module" src="/js/modulo/crear.js" defer>`.

#### ❌ Event listeners sobre elementos nulos (ZOMBIE_LISTENERS)

```js
// MAL — si el elemento no existe en esta ruta, lanza TypeError
document.getElementById('btnGuardar').addEventListener('click', handler);
```

```js
// BIEN — optional chaining o guarda condicional
document.getElementById('btnGuardar')?.addEventListener('click', handler);
// o
const btn = document.getElementById('btnGuardar');
if (btn) btn.addEventListener('click', handler);
```

#### ❌ Inyección HTML con `innerHTML`

```js
// MAL — XSS si `texto` viene del usuario
contenedor.innerHTML = `<p>${texto}</p>`;
```

```js
// BIEN
const p = document.createElement('p');
p.textContent = texto;
contenedor.appendChild(p);
```

#### ❌ Manipulación directa de estilos

```js
// MAL — mezcla JS con CSS
elemento.style.display = 'none';
elemento.style.color = 'red';
```

```js
// BIEN — usar clases BEM
elemento.classList.add('card--oculto');
elemento.classList.toggle('campo--error');
```

#### ✅ Pasar datos del backend al JS cliente

Usar `data-attributes` en lugar de variables globales inline:

```html
<!-- MAL — variable global -->
<script>const proyectoId = <%= proyecto.id %>;</script>

<!-- BIEN — data attribute -->
<div id="panel-financiero" data-proyecto-id="<%= proyecto.id %>">
```

```js
// En public/js/proyectos/detalle.js
const panel = document.getElementById('panel-financiero');
const proyectoId = panel?.dataset.proyectoId;
```

### Paso 4 — Auditar CSS

#### ✅ Variables corporativas en `:root`

```css
/* BIEN — variables centralizadas en base.css */
:root {
  --color-primary: #2563eb;
  --color-danger: #dc2626;
  --spacing-md: 1rem;
  --font-base: 'Inter', sans-serif;
}
```

#### ❌ Spaghetti selectors

```css
/* MAL — excesiva especificidad */
div.container ul.lista li a.link:hover { color: blue; }

/* MAL — ID para estilos */
#btnGuardar { background: green; }
```

```css
/* BIEN — BEM */
.lista__item { ... }
.lista__item--activo { ... }
.btn--primario { ... }
```

#### ✅ Responsive Design

```css
/* BIEN — unidades relativas y media queries */
.tarjeta { padding: 1rem; width: 100%; }

@media (min-width: 768px) {
  .tarjeta { width: 48%; }
}
```

### Paso 5 — Auditar formularios

Verificar en cada `<form>`:

| Check | Qué buscar |
|---|---|
| `action` apunta a la ruta correcta | `<form action="/gastos/nuevo" method="POST">` |
| Validación cliente | `required`, `minlength`, `pattern` en `<input>` o validación JS |
| Feedback de error en vista | `<% if (error) { %>` con mensaje descriptivo |
| Sin CSRF (riesgo) | Si no hay token CSRF, documentar como riesgo |
| Redirect correcto tras POST | Controlador redirige en éxito, no vuelve a renderizar el form |

### Paso 6 — Verificar accesibilidad básica

```html
<!-- ✅ Imágenes con alt -->
<img src="/logo.png" alt="Logo Cúbica ERP">

<!-- ✅ Jerarquía correcta de headings -->
<h1>Lista de Gastos</h1>
  <h2>Filtros</h2>
  <h2>Resultados</h2>

<!-- ✅ Labels asociados a inputs -->
<label for="rutProveedor">RUT Proveedor</label>
<input id="rutProveedor" name="rutProveedor" type="text">
```

### Paso 7 — Verificar estándar SII Chile en vistas

```ejs
<%# ✅ Formato correcto CLP %>
<%= monto.toLocaleString('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }) %>

<%# ✅ Formato fecha correcto %>
<%= new Date(fecha).toLocaleDateString('es-CL') %>

<%# ❌ Detectar y corregir %>
<%= monto.toLocaleString('es-MX', ...) %>   ← locale incorrecto
<%= (subtotal * 1.16).toFixed(2) %>          ← IVA incorrecto + decimales en CLP
```

---

## Bugs críticos de referencia

| ID | Descripción | Riesgo | Detección |
|---|---|---|---|
| `SSR_DATA_LEAK` | Pasar el objeto completo de DB a la vista EJS | Exposición de campos sensibles en HTML fuente | `grep "res.render.*req.user\|res.render.*Model"` |
| `ZOMBIE_LISTENERS` | JS global manipulando elementos ausentes en la página | TypeError que detiene otros scripts | `grep "getElementById\|querySelector" public/js` sin `?.` |
| `INSECURE_FORMS` | Formularios sin validación ni feedback de error | Mala UX + vulnerabilidad XSS/CSRF | Revisar `<form>` sin `<% if (error) %>` |
| `GLOBAL_SCOPE` | Funciones declaradas en `<script>` inline sin módulo | Colisiones entre páginas, código no testeable | `grep "^function \|^var " en bloques <script>` |
| `BUSINESS_IN_VIEW` | Cálculos monetarios o IVA dentro de `<% %>` | Duplicación de lógica, inconsistencias silenciosas | `grep "0\.19\|\.calcular\|\.reduce" en .ejs` |

---

## Checklist de auditoría completa

```
EJS Templates
[ ] Sin <%- %> con datos de usuario (XSS)
[ ] Sin cálculos o consultas dentro de <% %> (lógica en controlador)
[ ] Componentes repetidos en partials
[ ] Datos monetarios pre-formateados por el controlador
[ ] locale es-CL en fechas y montos CLP
[ ] IVA 0.19 — nunca 0.16

JS Cliente
[ ] Sin variables/funciones globales (IIFE o <script type="module">)
[ ] Event listeners con optional chaining (?.) o guarda condicional
[ ] Sin innerHTML con datos del usuario (.textContent o createElement)
[ ] Data-attributes para pasar datos del backend al JS
[ ] Scripts no críticos con defer o async
[ ] Archivos en public/js/<modulo>/<vista>.js (no inline)

CSS
[ ] Variables corporativas en :root (base.css)
[ ] Selectores BEM (sin IDs, sin anidación excesiva)
[ ] Unidades relativas (rem, %) y Media Queries

Formularios
[ ] action y method correctos
[ ] Validación cliente (required, pattern)
[ ] Feedback de error en vista (if error)
[ ] Redirect tras POST exitoso (no re-render del form)

Accesibilidad
[ ] Imágenes con alt
[ ] Jerarquía h1-h6 coherente
[ ] Labels asociados a inputs con for/id
```

---

## Estructura de archivos estándar

```
public/
├── css/
│   ├── base.css          ← variables :root, reset, tipografía
│   ├── layouts.css       ← grid, sidebar, contenedores
│   ├── components.css    ← botones, tarjetas, badges reutilizables
│   └── <modulo>.css      ← estilos específicos por módulo
└── js/
    ├── <modulo>/
    │   ├── lista.js      ← buscador, ordenación, filtros
    │   ├── crear.js      ← cálculos en tiempo real, validación
    │   └── detalle.js    ← acciones en la vista de detalle
    └── utils/            ← helpers compartidos (formatCLP, formatFecha)

src/interface/views/
├── layout.ejs            ← esqueleto HTML base
├── partials/
│   ├── sidebar.ejs
│   ├── navbar.ejs
│   └── <componente>.ejs  ← cards, modales, tablas reutilizables
└── <modulo>/
    ├── lista.ejs
    ├── crear.ejs
    └── detalle.ejs
```