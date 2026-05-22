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

    const ok = await CubicaUI.confirm(`¿Confirmar la emisión electrónica de esta factura usando ${plugin}?`, {
      title: 'Emisión Legal DTE',
      confirmText: 'Emitir Factura',
      isDanger: false
    });
    if (!ok) return;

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
        CubicaUI.toast(result.message || 'DTE emitido exitosamente.', 'success');
        setTimeout(() => window.location.reload(), 1500);
      } else {
        CubicaUI.alert(`Error: ${result.error}`, 'Error de Emisión');
      }
    } catch (err) {
      console.error(err);
      CubicaUI.alert('Error de red al intentar emitir el DTE.', 'Error de Conexión');
    } finally {
      btnEmitirDte.disabled = false;
      btnEmitirDte.innerHTML = originalContent;
    }
  });
})();
