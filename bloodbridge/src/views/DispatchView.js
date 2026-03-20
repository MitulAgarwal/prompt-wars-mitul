import { store } from '../state/store.js';
import { mapsService } from '../services/mapsService.js';

export class DispatchView {
  constructor(root) {
    this.root = root;
    this.timer = null;
  }

  async render() {
    const donor = store.getState('selectedDonor');
    const data = store.getState('extractedData');
    if (!donor) return store.setState('currentView', 'IntakeView');

    this.root.innerHTML = `
      <div class="dispatch-view text-center">
        <div class="success-anim">
          <svg class="checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
            <circle class="checkmark__circle" cx="26" cy="26" r="25" fill="none"/>
            <path class="checkmark__check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
          </svg>
        </div>
        
        <h2 class="orbitron neon-glow text-cyan">DONOR DISPATCHED</h2>
        
        <div class="tracking-card glass-panel text-left">
          <div class="row">
             <span>Case ID:</span>
             <span class="mono-text">BB-${Date.now().toString().slice(-6)}</span>
          </div>
          <div class="row">
             <span>Live ETA:</span>
             <span id="eta-countdown" role="status" class="mono-text text-urgent">${donor.etaMin}:00</span>
          </div>
          <div class="row">
             <span>Status:</span>
             <span class="text-cyan">En Route to ${data.hospital?.name || 'Hospital'}</span>
          </div>
        </div>
        
        <div id="route-map" class="map-container glass-panel mt-4"></div>

        <button id="new-emergency-btn" class="btn btn-secondary mt-4">
          HANDLE NEW EMERGENCY
        </button>
      </div>
    `;

    this._startCountdown(donor.etaMin);
    
    const hCoords = store.getState('hospitalCoords');
    if (hCoords && donor.lat) {
       await mapsService.initMap('route-map', { lat: (hCoords.lat + donor.lat)/2, lng: (hCoords.lng + donor.lng)/2 });
       try {
         const route = await mapsService.getDirections(
           { lat: donor.lat, lng: donor.lng },
           { lat: hCoords.lat, lng: hCoords.lng }
         );
         mapsService.renderRoute(route);
       } catch (err) {
         console.warn('Directions failed', err);
       }
    }

    this.root.querySelector('#new-emergency-btn').addEventListener('click', () => {
      store.setState('extractedData', null);
      store.setState('selectedDonor', null);
      store.setState('currentView', 'IntakeView');
    });
  }

  _startCountdown(minutes) {
    let totalSeconds = minutes * 60;
    const el = this.root.querySelector('#eta-countdown');
    
    this.timer = setInterval(() => {
      totalSeconds--;
      if (totalSeconds <= 0) {
        clearInterval(this.timer);
        el.textContent = "ARRIVED";
        return;
      }
      const m = Math.floor(totalSeconds / 60);
      const s = totalSeconds % 60;
      el.textContent = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }, 1000);
  }

  destroy() {
    if (this.timer) clearInterval(this.timer);
  }
}
