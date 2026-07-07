// ============================================================
// 可复用对话框组件
//   Dialog.confirm({title, message, confirmText, cancelText, danger}) -> Promise<boolean>
//   Dialog.prompt({title, message, defaultValue, placeholder})        -> Promise<string|null>
//   Dialog.alert({title, message, confirmText})                       -> Promise<void>
// 复用应用内 .modal / .modal-content / .btn-* 样式，风格统一，替代原生 alert/confirm/prompt
// ============================================================
(function (global) {
    function esc(s) {
        if (s == null) return '';
        return String(s).replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[c]));
    }

    function open(opts) {
        const {
            title, message, input = false, defaultValue = '', placeholder = '',
            confirmText = '确定', cancelText = '取消', danger = false, showCancel = true
        } = opts;

        return new Promise(resolve => {
            const overlay = document.createElement('div');
            overlay.className = 'modal app-dialog';

            const box = document.createElement('div');
            box.className = 'modal-content app-dialog-content';

            let html = '';
            if (title) html += `<h3>${esc(title)}</h3>`;
            if (message) html += `<p>${esc(message)}</p>`;
            if (input) {
                html += `<div class="input-group">
                    <input type="text" class="form-input app-dialog-input" placeholder="${esc(placeholder)}">
                </div>`;
            }
            html += `<div class="modal-actions">`;
            if (showCancel) {
                html += `<button type="button" class="btn-secondary app-dialog-cancel">${esc(cancelText)}</button>`;
            }
            html += `<button type="button" class="btn-primary app-dialog-ok${danger ? ' btn-danger' : ''}">${esc(confirmText)}</button>`;
            html += `</div>`;

            box.innerHTML = html;
            overlay.appendChild(box);
            document.body.appendChild(overlay);

            const inputEl = box.querySelector('.app-dialog-input');
            const okBtn = box.querySelector('.app-dialog-ok');
            const cancelBtn = box.querySelector('.app-dialog-cancel');

            if (inputEl) {
                inputEl.value = defaultValue;
                setTimeout(() => { inputEl.focus(); inputEl.select(); }, 0);
            } else {
                setTimeout(() => okBtn.focus(), 0);
            }

            function cleanup(result) {
                document.removeEventListener('keydown', onKey, true);
                overlay.remove();
                resolve(result);
            }
            const onConfirm = () => cleanup(input ? inputEl.value : true);
            const onCancel = () => cleanup(input ? null : false);

            okBtn.addEventListener('click', onConfirm);
            if (cancelBtn) cancelBtn.addEventListener('click', onCancel);
            overlay.addEventListener('click', e => { if (e.target === overlay) onCancel(); });

            function onKey(e) {
                if (e.key === 'Escape') {
                    e.preventDefault(); e.stopPropagation(); onCancel();
                } else if (e.key === 'Enter') {
                    e.preventDefault(); e.stopPropagation(); onConfirm();
                }
            }
            // 捕获阶段监听，优先于页面全局快捷键
            document.addEventListener('keydown', onKey, true);
        });
    }

    const Dialog = {
        confirm(opts) {
            if (typeof opts === 'string') opts = { message: opts };
            opts = opts || {};
            return open({
                title: opts.title || '请确认',
                message: opts.message || '',
                confirmText: opts.confirmText || '确定',
                cancelText: opts.cancelText || '取消',
                danger: !!opts.danger,
                showCancel: true
            });
        },
        prompt(opts) {
            if (typeof opts === 'string') opts = { message: opts };
            opts = opts || {};
            return open({
                title: opts.title || '',
                message: opts.message || '',
                input: true,
                defaultValue: opts.defaultValue || '',
                placeholder: opts.placeholder || '',
                confirmText: opts.confirmText || '确定',
                cancelText: opts.cancelText || '取消',
                showCancel: true
            });
        },
        alert(opts) {
            if (typeof opts === 'string') opts = { message: opts };
            opts = opts || {};
            return open({
                title: opts.title || '提示',
                message: opts.message || '',
                confirmText: opts.confirmText || '知道了',
                showCancel: false
            });
        }
    };

    global.Dialog = Dialog;
})(window);
