import { SAMPLE_INPUTS } from '../data/sampleInputs.js';

export const DevPanel = () => `
  <div id="dev-panel" class="dev-panel collapsed glass-panel">
    <button id="dev-panel-toggle" class="btn btn-secondary" aria-label="Toggle Developer Panel">🛠 Dev Panel</button>
    <div class="dev-panel-content">
      <h3>Test Scenarios</h3>
      <button class="btn btn-secondary test-btn" data-action="load-tamil">Load Tamil Message</button>
      <button class="btn btn-secondary test-btn" data-action="load-hindi">Load Hindi Message</button>
      <button class="btn btn-secondary test-btn" data-action="load-english">Load English Ambiguous</button>
      
      <div class="mock-mode-toggle">
        <label>
          <input type="checkbox" id="mock-mode-checkbox">
          MOCK MODE (Bypass APIs)
        </label>
      </div>
    </div>
  </div>
`;

export const DevPanelLogic = {
  init() {
    const toggle = document.getElementById('dev-panel-toggle');
    const panel = document.getElementById('dev-panel');
    const mockCheck = document.getElementById('mock-mode-checkbox');
    
    if (window.env?.MOCK_MODE && mockCheck) {
       mockCheck.checked = true;
    }

    if (toggle) {
      toggle.addEventListener('click', () => {
        panel.classList.toggle('collapsed');
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'D') {
        panel.classList.toggle('collapsed');
      }
    });

    document.querySelectorAll('.test-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const action = e.target.getAttribute('data-action');
        const textarea = document.getElementById('intake-textarea');
        if (!textarea) return;
        
        if (action === 'load-tamil') {
          textarea.value = SAMPLE_INPUTS.tamil;
        } else if (action === 'load-hindi') {
          textarea.value = SAMPLE_INPUTS.hindi;
        } else if (action === 'load-english') {
          textarea.value = SAMPLE_INPUTS.english;
        }
      });
    });
  }
};
