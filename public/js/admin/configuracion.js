(() => {
  'use strict';

  const form = document.querySelector('#formConfiguracion');
  const btn = document.querySelector('#btnGuardarConfig');

  form?.addEventListener('submit', (e) => {
    if (!confirm('¿Desea guardar los cambios de configuración? Esto puede afectar el comportamiento de todos los módulos.')) {
      e.preventDefault();
    }
  });
})();
