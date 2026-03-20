/**
 * Focus management utilities
 */
export const getFocusableElements = (container) => {
  return Array.from(container.querySelectorAll(
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
  ));
};

let previousFocus = null;

export const trapFocus = (modal) => {
  previousFocus = document.activeElement;
  const focusable = getFocusableElements(modal);
  if (focusable.length === 0) return;
  
  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  modal.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      if (e.shiftKey) { // Shift + Tab
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else { // Tab
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
  });

  first.focus();
};

export const releaseFocus = () => {
  if (previousFocus) {
    previousFocus.focus();
    previousFocus = null;
  }
};

export const announceToScreenReader = (message, priority = 'polite') => {
  const el = document.getElementById(priority === 'assertive' ? 'urgent-announcements' : 'live-announcements');
  if (el) {
    el.textContent = '';
    setTimeout(() => { el.textContent = message; }, 50);
  }
};
