(() => {
  const forms = document.querySelectorAll('form[data-confirm-message]');

  forms.forEach((form) => {
    form.addEventListener('submit', (event) => {
      const message = form.getAttribute('data-confirm-message');
      if (message && !window.confirm(message)) {
        event.preventDefault();
      }
    });
  });

  // Emisión de DTE con Plugin
  const btnEmitirDte = document.getElementById('btnEmitirDte');
  btnEmitirDte?.addEventListener('click', async () => {
    const id = btnEmitirDte.dataset.id;
    const plugin = btnEmitirDte.dataset.plugin;

    if (!confirm(`¿Confirmar la emisión electrónica de esta factura usando ${plugin}?`)) return;

    btnEmitirDte.disabled = true;
    const originalContent = btnEmitirDte.innerHTML;
    btnEmitirDte.innerHTML = '<span>Emitiendo...</span>';

    try {
      const response = await fetch(`/facturacion/${id}/emitir-dte`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const result = await response.json();

      if (result.success) {
        alert(result.message || 'DTE emitido exitosamente.');
        window.location.reload();
      } else {
        alert(`Error: ${result.error}`);
      }
    } catch (err) {
      console.error(err);
      alert('Error de red al intentar emitir el DTE.');
    } finally {
      btnEmitirDte.disabled = false;
      btnEmitirDte.innerHTML = originalContent;
    }
  });
})();
