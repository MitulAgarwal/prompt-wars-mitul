import { announceToScreenReader } from '../utils/accessibility.js';

export const Toast = {
  container: null,
  
  init() {
    this.container = document.getElementById('toast-container');
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.id = 'toast-container';
      document.body.appendChild(this.container);
    }
  },

  show(message, type = 'info') {
    if (!this.container) this.init();

    const toast = document.createElement('div');
    toast.className = `toast toast-${type} glass-panel`;
    toast.textContent = message;

    this.container.appendChild(toast);
    
    requestAnimationFrame(() => toast.classList.add('show'));
    
    announceToScreenReader(message, type === 'error' ? 'assertive' : 'polite');

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 5000);
  }
};
