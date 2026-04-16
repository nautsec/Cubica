/**
 * detalle.js — Lógica cliente para el detalle de proyecto
 * ESM6 · Sin variables globales · .textContent siempre
 */
(() => {
  // ── Cambio de estado vía fetch ──────────────────────────────────
  const estadoAcciones = document.getElementById('estadoAcciones');
  const estadoMsg = document.getElementById('estadoMsg');
  const proyectoId = estadoAcciones?.dataset.proyectoId;

  estadoAcciones?.querySelectorAll('.btn-estado').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const accion = btn.dataset.accion;
      if (!accion || !proyectoId) return;

      const confirmMsg = `¿Confirma la acción: ${accion} el proyecto?`;
      if (!window.confirm(confirmMsg)) return;

      try {
        const res = await fetch(`/proyectos/${proyectoId}/estado`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ accion }),
        });
        const data = await res.json();

        if (data.ok) {
          estadoMsg.hidden = false;
          estadoMsg.className = 'estado-msg estado-msg--ok';
          estadoMsg.textContent = `Estado actualizado: ${data.estado.replace('_', ' ')}`;
          setTimeout(() => window.location.reload(), 900);
        } else {
          estadoMsg.hidden = false;
          estadoMsg.className = 'estado-msg estado-msg--error';
          estadoMsg.textContent = data.error ?? 'Error al cambiar estado.';
        }
      } catch {
        estadoMsg.hidden = false;
        estadoMsg.className = 'estado-msg estado-msg--error';
        estadoMsg.textContent = 'Error de conexión.';
      }
    });
  });

  // ── Confirmar eliminación de proyecto ───────────────────────────
  const btnEliminar = document.getElementById('btnEliminarProyecto');
  const formEliminar = document.getElementById('formEliminarProyecto');

  btnEliminar?.addEventListener('click', () => {
    if (window.confirm('¿Eliminar este proyecto y todas sus tareas? Esta acción no se puede deshacer.')) {
      formEliminar?.submit();
    }
  });

  // ── Modal de edición de tarea ───────────────────────────────────
  const modal = document.getElementById('modalEditarTarea');
  const formEditar = document.getElementById('formEditarTarea');
  const proyectoIdBase = window.location.pathname.split('/')[2];

  const cerrarModal = () => {
    modal?.classList.remove('modal-overlay--visible');
  };

  document.getElementById('modalCerrar')?.addEventListener('click', cerrarModal);
  document.getElementById('modalCancelar')?.addEventListener('click', cerrarModal);

  modal?.addEventListener('click', (e) => {
    if (e.target === modal) cerrarModal();
  });

  document.querySelectorAll('[id^="btnEditarTarea-"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const { tareaId, titulo, descripcion, estado, responsable, horasEstimadas, horasReales, fechaVencimiento } =
        btn.dataset;

      if (!formEditar) return;
      formEditar.action = `/proyectos/${proyectoIdBase}/tareas/${tareaId}/editar`;

      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (el.tagName === 'TEXTAREA') el.textContent = val ?? '';
        else el.value = val ?? '';
      };

      setVal('eTitulo', titulo);
      setVal('eDescripcion', descripcion);
      setVal('eEstado', estado);
      setVal('eResponsable', responsable);
      setVal('eFechaVencimiento', fechaVencimiento);
      setVal('eHorasEstimadas', horasEstimadas);
      setVal('eHorasReales', horasReales);

      if (modal) modal.classList.add('modal-overlay--visible');
    });
  });

  // ── Confirmar eliminación de tareas ─────────────────────────────
  document.querySelectorAll('.btn-eliminar-tarea').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (window.confirm('¿Eliminar esta tarea? Esta acción no se puede deshacer.')) {
        btn.closest('form')?.submit();
      }
    });
  });
})();
