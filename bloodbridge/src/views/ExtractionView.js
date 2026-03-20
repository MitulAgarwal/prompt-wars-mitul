import { store } from '../state/store.js';
import { BloodTypeBadge } from '../components/BloodTypeBadge.js';
import { maskPhone } from '../utils/piiMasker.js';

export class ExtractionView {
  constructor(root) {
    this.root = root;
  }

  async render() {
    const data = store.getState('extractedData');
    if (!data) {
      store.setState('currentView', 'IntakeView');
      return;
    }

    const confScore = Math.round(data.confidenceScore * 100);
    const confBar = '█'.repeat(Math.round(confScore / 10)) + '░'.repeat(10 - Math.round(confScore / 10));

    this.root.innerHTML = `
      <div class="extraction-view" aria-live="polite">
        <h2 class="orbitron">STRUCTURED INTELLIGENCE</h2>
        
        <div class="disclaimer banner">
          ⚠️ Always verify with hospital before dispatching.
        </div>

        <div class="data-card glass-panel">
          <div class="card-header">
            <h3>PATIENT PROFILE <span class="urgency-${data.urgencyLevel}">[${data.urgencyLevel}]</span></h3>
          </div>
          <div class="card-table">
            <div class="row">
              <span class="label">Blood Type</span>
              <span class="value">${BloodTypeBadge(data.bloodType)}</span>
            </div>
            <div class="row">
              <span class="label">Hospital</span>
              <span class="value" contenteditable="true" id="hospital-edit">${data.hospital?.name || 'Unknown'}, ${data.hospital?.city || ''}</span>
            </div>
            <div class="row">
              <span class="label">Department</span>
              <span class="value">${data.department || 'N/A'}</span>
            </div>
            <div class="row">
              <span class="label">Patient ID</span>
              <span class="value mono-text">${data.patientId || 'N/A'}</span>
            </div>
            <div class="row">
              <span class="label">Units Needed</span>
              <span class="value">${data.unitsNeeded || 'Unknown'} units</span>
            </div>
            <div class="row">
              <span class="label">Contact</span>
              <span class="value">${data.contactPerson || 'N/A'} ${maskPhone(data.contactPhone)}</span>
            </div>
          </div>
          
          <div class="card-footer meta-section mono-text">
            <div>Confidence: ${confBar} ${confScore}%</div>
            <div>Source Lang: ${data.detectedLanguage || 'Unknown'}</div>
            <div>Extracted by Gemini 1.5 Flash</div>
          </div>
        </div>

        <button id="find-donors-btn" class="btn btn-primary full-width orbitron neon-glow mt-4">
          FIND DONORS NOW →
        </button>
      </div>
    `;

    this._attachEvents();
    this._initPlacesAutocomplete();
  }

  _attachEvents() {
    this.root.querySelector('#find-donors-btn').addEventListener('click', () => {
      store.setState('currentView', 'DonorMapView');
    });
  }

  _initPlacesAutocomplete() {
    // We would initialize window.google.maps.places.Autocomplete here if it wasn't a contenteditable div
  }

  destroy() {}
}
