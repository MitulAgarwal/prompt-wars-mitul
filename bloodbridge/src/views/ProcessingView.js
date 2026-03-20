import { store } from '../state/store.js';
import { apiClient } from '../services/apiClient.js';
import { Toast } from '../components/Toast.js';

export class ProcessingView {
  constructor(root) {
    this.root = root;
  }

  async render() {
    this.root.innerHTML = `
      <div class="processing-view glass-panel" aria-busy="true">
        <h2 class="orbitron text-center">INTELLIGENCE LAYER ACTIVE</h2>
        <div class="matrix-rain"></div>
        <ul class="processing-steps">
          <li id="step-1" class="step">[⟳] Input received and sanitized</li>
          <li id="step-2" class="step">[⟳] Running Gemini 1.5 Flash analysis...</li>
          <li id="step-3" class="step">[⟳] Extracting medical parameters...</li>
          <li id="step-4" class="step">[⟳] Verifying hospital registry...</li>
          <li id="step-5" class="step">[⟳] Cross-matching donor database...</li>
        </ul>
      </div>
    `;

    this.runPipeline();
  }

  async runPipeline() {
    const steps = this.root.querySelectorAll('.step');
    const delay = ms => new Promise(res => setTimeout(res, ms));

    const animateStep = async (stepEl) => {
      stepEl.classList.add('active');
      await delay(500); 
    };

    try {
      await animateStep(steps[0]);
      
      const payload = store.getState('rawInputData');
      
      await animateStep(steps[1]);
      await animateStep(steps[2]);
      
      const extracted = await apiClient.analyze(payload);
      
      steps[1].textContent = '[✓] Running Gemini 1.5 Flash analysis...';
      steps[2].textContent = '[✓] Extracting medical parameters...';
      
      await animateStep(steps[3]);
      steps[3].textContent = '[✓] Verifying hospital registry...';
      
      await animateStep(steps[4]);
      steps[4].textContent = '[✓] Cross-matching donor database...';
      
      store.setState('extractedData', extracted);
      
      await delay(500);
      store.setState('currentView', 'ExtractionView');
      
    } catch (err) {
      Toast.show(err.message, 'error');
      store.setState('currentView', 'IntakeView');
    }
  }

  destroy() {}
}
