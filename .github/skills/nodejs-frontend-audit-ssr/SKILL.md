--
name: nodejs-frontend-audit-ssr
description: Guía de auditoría para capas de presentación en aplicaciones Node.js usando EJS, CSS puro y Vanilla JS (ESM).
version: 1.0.0
--
targets:
  view_engine: EJS (Embedded JavaScript)
  styling: CSS3 (Custom Properties / BEM)
  client_scripts: Vanilla JavaScript (ESM6)
  architecture: Model-View-Controller (MVC)

checkpoints:
  ejs_templates:
    - rule: "Lógica de Negocio Prohibida"
      check: "No deben existir consultas a modelos de Sequelize o cálculos complejos dentro de las etiquetas <% %>."
      fix: "Mover la lógica al Controller y pasar solo variables finales a la vista."
    - bug_pattern: "Vulnerabilidad XSS"
      detection: "Uso de <%- %> para renderizar variables dinámicas provenientes del usuario."
      fix: "Cambiar a <%= %> para escapar caracteres HTML de forma segura."
    - rule: "Modularización (DRY)"
      check: "Componentes repetitivos (navbar, cards, modales) deben estar en /views/partials/."

  css_maintainability:
    - rule: "Arquitectura de Estilos"
      check: "Uso de CSS Variables (:root) para colores, fuentes y espaciados corporativos."
    - bug_pattern: "Spaghetti Selectors"
      detection: "Selectores con excesiva anidación (ej. div ul li a) o uso de IDs para diseño."
      fix: "Implementar metodología BEM (block__element--modifier)."
    - rule: "Responsive Design"
      check: "Uso de unidades relativas (rem, em, %) y presencia de Media Queries para dispositivos móviles."

  client_side_js:
    - bug_pattern: "Memory Leaks / Uncaught Errors"
      detection: "Event Listeners añadidos a elementos que pueden ser nulos en ciertas rutas sin validación previa."
      fix: "Implementar Optional Chaining o if (element) { ... }."
    - rule: "Aislamiento de Scope"
      check: "Evitar el uso de variables globales. Usar IIFE o <script type='module'>."
    - bug_pattern: "Inyección de HTML"
      detection: "Uso de .innerHTML para insertar datos del usuario en el DOM."
      fix: "Usar .textContent o sanitizar antes de insertar."

  performance_assets:
    - rule: "Optimización de Carga"
      check: "Scripts no críticos deben usar los atributos 'defer' o 'async'."
    - rule: "Accesibilidad (A11y)"
      check: "Imágenes con atributo 'alt' descriptivo y jerarquía de encabezados (h1-h6) coherente."

directory_structure_standard:
  public/css: "Organizado por base.css, layouts.js y components.css."
  public/js: "Scripts divididos en módulos reutilizables y scripts específicos por vista."
  views/partials: "Fragmentos de código reutilizables (header, footer, forms)."
  views/layouts: "Estructuras base (esqueletos HTML) si se usa ejs-mate o similares."

critical_bugs_list:
  - id: "SSR_DATA_LEAK"
    description: "Pasar el objeto 'user' completo de la DB a la vista EJS."
    risk: "Exposición accidental de hashes de contraseñas en comentarios HTML o scripts."
  - id: "ZOMBIE_LISTENERS"
    description: "JS cargado globalmente intentando manipular elementos que no existen en la página actual."
    risk: "Errores de consola que detienen la ejecución de otros scripts."
  - id: "INSECURE_FORMS"
    description: "Formularios sin validación de feedback en tiempo real o sin CSRF token visible."
    risk: "Mala experiencia de usuario y vulnerabilidad a ataques Cross-Site."

best_practices:
  - "Validar formularios en cliente (UX) y servidor (Seguridad)."
  - "Usar 'data-attributes' para pasar información del backend al JS del cliente de forma limpia."
  - "Mantener el CSS separado del JS (evitar manipular .style directamente, preferir .classList.toggle)."