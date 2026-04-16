/**
 * crear.js — Lógica cliente para el formulario de cliente (crear y editar)
 * Muestra/oculta el campo "Persona de contacto" según el tipo seleccionado.
 * ESM6 · Sin variables globales
 */
(() => {
  const selectTipo = document.getElementById('tipo');
  const grupoContacto = document.getElementById('grupoContacto');
  const inputContacto = document.getElementById('contacto');

  const actualizarVisibilidadContacto = () => {
    if (!selectTipo || !grupoContacto || !inputContacto) return;

    if (selectTipo.value === 'persona_juridica') {
      grupoContacto.style.display = '';
      inputContacto.required = false;
    } else {
      grupoContacto.style.display = 'none';
      inputContacto.required = false;
      inputContacto.value = '';
    }
  };

  selectTipo?.addEventListener('change', actualizarVisibilidadContacto);

  // Ejecutar al cargar para respetar el valor inicial (edición)
  actualizarVisibilidadContacto();
})();
