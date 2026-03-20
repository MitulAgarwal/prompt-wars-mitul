import { trapFocus, releaseFocus } from '../utils/accessibility.js';

export class Modal {
  constructor(id, contentHtml, onConfirm, onCancel) {
    this.id = id;
    this.contentHtml = contentHtml;
    this.onConfirm = onConfirm;
    this.onCancel = onCancel;
  }

  render() {
    const existing = document.getElementById(this.id);
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = this.id;
    overlay.innerHTML = `
      <div class="modal-content glass-panel" role="dialog" aria-modal="true">
        ${this.contentHtml}
        <div class="modal-actions">
          <button class="btn btn-secondary cancel-btn">Cancel</button>
          <button class="btn btn-primary confirm-btn">Confirm</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    overlay.querySelector('.cancel-btn').addEventListener('click', () => {
      this.close();
      if (this.onCancel) this.onCancel();
    });

    overlay.querySelector('.confirm-btn').addEventListener('click', () => {
      this.close();
      if (this.onConfirm) this.onConfirm();
    });

    // Escape listener
    this.escListener = (e) => {
      if (e.key === 'Escape') {
        this.close();
        if (this.onCancel) this.onCancel();
      }
    };
    document.addEventListener('keydown', this.escListener);

    trapFocus(overlay.querySelector('.modal-content'));
  }

  close() {
    const el = document.getElementById(this.id);
    if (el) el.remove();
    document.removeEventListener('keydown', this.escListener);
    releaseFocus();
  }
}
