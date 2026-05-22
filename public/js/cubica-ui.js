/**
 * CubicaUI — Sistema de notificaciones y modales personalizados
 * Cúbica ERP · 2026
 */
(function() {
    const CubicaUI = {
        /**
         * Muestra una alerta simple
         */
        alert: function(message, title = 'Atención') {
            return new Promise((resolve) => {
                const modal = this._createModal({
                    title,
                    body: message,
                    confirmText: 'Aceptar',
                    hideCancel: true
                });
                
                modal.onConfirm = () => {
                    this._closeModal(modal);
                    resolve();
                };
                
                this._showModal(modal);
            });
        },

        /**
         * Muestra un diálogo de confirmación
         */
        confirm: function(message, { title = 'Confirmar acción', confirmText = 'Confirmar', cancelText = 'Cancelar', isDanger = false } = {}) {
            return new Promise((resolve) => {
                const modal = this._createModal({
                    title,
                    body: message,
                    confirmText,
                    cancelText,
                    isDanger
                });
                
                modal.onConfirm = () => {
                    this._closeModal(modal);
                    resolve(true);
                };
                
                modal.onCancel = () => {
                    this._closeModal(modal);
                    resolve(false);
                };
                
                this._showModal(modal);
            });
        },

        /**
         * Muestra una notificación temporal (Toast)
         */
        toast: function(message, type = 'info', duration = 3000) {
            let container = document.querySelector('.toast-container');
            if (!container) {
                container = document.createElement('div');
                container.className = 'toast-container';
                document.body.appendChild(container);
            }

            const toast = document.createElement('div');
            toast.className = `toast toast--${type}`;
            toast.innerHTML = `
                <div class="toast__icon">
                    ${this._getIcon(type)}
                </div>
                <div class="toast__message">${message}</div>
            `;

            container.appendChild(toast);

            setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transform = 'translateX(100%)';
                toast.style.transition = 'all 0.3s ease';
                setTimeout(() => toast.remove(), 300);
            }, duration);
        },

        // Métodos internos
        _createModal: function({ title, body, confirmText, cancelText, hideCancel, isDanger }) {
            const overlay = document.createElement('div');
            overlay.className = 'modal-overlay';
            
            const modalClass = isDanger ? 'modal modal--danger' : 'modal';
            
            overlay.innerHTML = `
                <div class="${modalClass}">
                    <div class="modal__header">
                        <h3 class="modal__title">${title}</h3>
                        <button class="modal__close">&times;</button>
                    </div>
                    <div class="modal__body">
                        ${body}
                    </div>
                    <div class="modal__footer">
                        ${!hideCancel ? `<button class="btn btn--ghost modal-cancel">${cancelText}</button>` : ''}
                        <button class="btn ${isDanger ? 'btn--danger' : 'btn--primary'} modal-confirm">${confirmText}</button>
                    </div>
                </div>
            `;

            document.body.appendChild(overlay);
            
            const modalObj = {
                overlay,
                onConfirm: null,
                onCancel: null
            };

            overlay.querySelector('.modal-confirm').onclick = () => modalObj.onConfirm?.();
            if (!hideCancel) {
                overlay.querySelector('.modal-cancel').onclick = () => modalObj.onCancel?.();
            }
            overlay.querySelector('.modal__close').onclick = () => {
                if (hideCancel) modalObj.onConfirm?.();
                else modalObj.onCancel?.();
            };

            return modalObj;
        },

        _showModal: function(modal) {
            setTimeout(() => modal.overlay.classList.add('modal-overlay--visible'), 10);
        },

        _closeModal: function(modal) {
            modal.overlay.classList.remove('modal-overlay--visible');
            setTimeout(() => modal.overlay.remove(), 300);
        },

        _getIcon: function(type) {
            const icons = {
                success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><polyline points="20 6 9 17 4 12"></polyline></svg>',
                error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
                info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>',
                warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>'
            };
            return icons[type] || icons.info;
        }
    };

    window.CubicaUI = CubicaUI;

    // Sobrecargar nativos (opcional, pero útil para no cambiar todo el código)
    // window.alert = (msg) => CubicaUI.alert(msg);
    // window.confirm = (msg) => { console.warn('confirm() is async now, use CubicaUI.confirm()'); return true; };
})();
