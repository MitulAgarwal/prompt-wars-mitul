import { store } from '../state/store.js';
import { mapsService } from '../services/mapsService.js';
import { apiClient } from '../services/apiClient.js';
import { DonorCard } from '../components/DonorCard.js';
import { Modal } from '../components/Modal.js';
import { Toast } from '../components/Toast.js';

export class DonorMapView {
  constructor(root) {
    this.root = root;
    this.donors = [];
  }

  async render() {
    const data = store.getState('extractedData');
    if (!data) return store.setState('currentView', 'IntakeView');

    this.root.innerHTML = `
      <div class="donor-map-view">
        <h2 class="orbitron">MISSION CONTROL</h2>
        <div id="map-container" class="map-container glass-panel" aria-label="Map view"></div>
        <div class="donor-grid" id="donor-grid" aria-live="polite">
          <div class="text-center loading-text">Scanning for donors...</div>
        </div>
      </div>
    `;

    try {
       const hLat = 13.0628; 
       const hLng = 80.2526;
       store.setState('hospitalCoords', { lat: hLat, lng: hLng });

       await mapsService.initMap('map-container', { lat: hLat, lng: hLng });
       
       mapsService.addMarker({ lat: hLat, lng: hLng }, {
         title: data.hospital?.name || 'Hospital',
         icon: {
           path: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4 11h-3v3c0 .55-.45 1-1 1s-1-.45-1-1v-3H8c-.55 0-1-.45-1-1s.45-1 1-1h3V8c0-.55.45-1 1-1s1 .45 1 1v3h3c.55 0 1 .45 1 1s-.45 1-1 1z",
           fillColor: "#FF2D55",
           fillOpacity: 1,
           strokeWeight: 0,
           scale: 1.5
         }
       });

       const mockCheckbox = document.getElementById('mock-mode-checkbox');
       if (mockCheckbox && mockCheckbox.checked) {
          const { MOCK_DONORS } = await import('../data/mockDonors.js');
          const { rankDonors } = await import('../../server/services/donorMatcher.js');
          this.donors = rankDonors(MOCK_DONORS, data.bloodType, { lat: hLat, lng: hLng });
       } else {
          this.donors = await apiClient.getDonors(data.bloodType, hLat, hLng);
       }
       
       this._renderDonors();
    } catch (err) {
       console.error(err);
       document.getElementById('map-container').innerHTML = `<div class="fallback-text">Map unavailable — showing fallback list</div>`;
       this.donors = await apiClient.getDonors(data.bloodType);
       this._renderDonors();
    }
  }

  _renderDonors() {
    const grid = this.root.querySelector('#donor-grid');
    if (this.donors.length === 0) {
      grid.innerHTML = `<div class="text-center fallback-text">No matching donors found.</div>`;
      return;
    }

    grid.innerHTML = this.donors.map(d => DonorCard(d)).join('');

    this.donors.forEach(d => {
       const color = d.bloodType === store.getState('extractedData').bloodType ? '#FF2D55' : 
                    (d.bloodType === 'O-' ? '#00F5FF' : '#7C3AED');
       
       mapsService.addMarker({ lat: d.lat, lng: d.lng }, {
         icon: {
           path: "M12 21.5c-3.3 0-6-2.7-6-6 0-4.5 6-12.5 6-12.5s6 8 6 12.5c0 3.3-2.7 6-6 6z",
           fillColor: color,
           fillOpacity: 0.9,
           strokeWeight: 1,
           strokeColor: "#FFF",
           scale: 1.2
         }
       });
    });

    grid.querySelectorAll('.dispatch-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.getAttribute('data-id');
        const donor = this.donors.find(d => d.id === id);
        this._confirmDispatch(donor);
      });
    });
  }

  _confirmDispatch(donor) {
    const data = store.getState('extractedData');
    const msg = `BloodBridge Alert: ${data.bloodType} blood needed urgently at ${data.hospital?.name || 'Hospital'} ICU. Patient: ${data.patientId || 'N/A'}. Please confirm availability. Reply YES to accept. Case: BB-${Date.now().toString().slice(-4)}`;
    
    const content = `
      <h3>Confirm Dispatch Alert</h3>
      <p>Sending simulated SMS to <strong>Donor ${donor.id}</strong>:</p>
      <div class="mock-sms mono-text">${msg}</div>
    `;

    const modal = new Modal('dispatch-modal', content, () => {
      store.setState('selectedDonor', donor);
      Toast.show(`Donor ${donor.id} dispatched successfully`, 'success');
      store.setState('currentView', 'DispatchView');
    });
    modal.render();
  }

  destroy() {}
}
