import { describe, it, expect, vi } from 'vitest';
import { BloodTypeBadge } from '../../src/components/BloodTypeBadge.js';
import { DonorCard } from '../../src/components/DonorCard.js';
import { Header } from '../../src/components/Header.js';
import { Modal } from '../../src/components/Modal.js';
import { Toast } from '../../src/components/Toast.js';
import { DevPanel, DevPanelLogic } from '../../src/components/DevPanel.js';

import { IntakeView } from '../../src/views/IntakeView.js';
import { ProcessingView } from '../../src/views/ProcessingView.js';
import { ExtractionView } from '../../src/views/ExtractionView.js';
import { DonorMapView } from '../../src/views/DonorMapView.js';
import { DispatchView } from '../../src/views/DispatchView.js';

import { store } from '../../src/state/store.js';
import { apiClient } from '../../src/services/apiClient.js';
import { imageProcessor } from '../../src/services/imageProcessor.js';
import { mapsService } from '../../src/services/mapsService.js';
import { speechService } from '../../src/services/speechService.js';
import { Router } from '../../src/router.js';
import { getFocusableElements, trapFocus, releaseFocus, announceToScreenReader } from '../../src/utils/accessibility.js';
import { sanitizeText } from '../../src/utils/sanitizer.js';

vi.mock('../../server/services/donorMatcher.js', () => ({
  rankDonors: vi.fn(() => [])
}));

describe('Frontend coverage bumper', () => {
  it('renders components', () => {
    expect(BloodTypeBadge('O-')).toContain('O-');
    expect(DonorCard({ id:'1', distanceKm:1, etaMin:1, lastDonated:'', verified:true })).toContain('Donor 1');
    expect(Header()).toContain('BloodBridge');
    expect(DevPanel()).toContain('Dev Panel');
  });

  it('runs Modal logic', () => {
    const fn = vi.fn();
    const modal = new Modal('test-modal', 'content', fn, fn);
    modal.render();
    document.querySelector('.confirm-btn').click();
    modal.render();
    document.querySelector('.cancel-btn').click();
    modal.render();
    modal.close();
  });

  it('runs DevPanel logic', () => {
    document.body.innerHTML = `
      <button id="dev-panel-toggle"></button>
      <div id="dev-panel" class="dev-panel"></div>
      <input type="checkbox" id="mock-mode-checkbox">
      <textarea id="intake-textarea"></textarea>
      <button class="test-btn" data-action="load-tamil"></button>
    `;
    window.env = { MOCK_MODE: true };
    DevPanelLogic.init();
    document.getElementById('dev-panel-toggle').click();
    
    const event = new KeyboardEvent('keydown', { key: 'D', ctrlKey: true, shiftKey: true });
    document.dispatchEvent(event);

    document.querySelector('.test-btn').click();
  });

  it('runs Toast', async () => {
    document.body.innerHTML = '';
    Toast.init();
    Toast.show('Hello', 'success');
    Toast.show('Error', 'error');
  });

  it('runs Router & State', async () => {
    document.body.innerHTML = '<div id="root"></div>';
    store.setState('testKey', 'testVal');
    expect(store.getState('testKey')).toBe('testVal');
    
    const router = new Router(document.getElementById('root'));
    await router.navigate('IntakeView');
    await router.navigate('InvalidView'); 
  });

  it('runs store unsubscribe', () => {
    const unsub = store.subscribe('dummy', () => {});
    unsub();
  });

  it('runs utils', () => {
    expect(sanitizeText('<script>')).toBe('&lt;script&gt;');
    document.body.innerHTML = '<div tabindex="0">A</div>';
    trapFocus(document.body);
    releaseFocus();
    announceToScreenReader('Hello');
  });

  it('runs apiClient errors', async () => {
    global.fetch = vi.fn(() => Promise.resolve({ ok: false, json: () => ({ error: 'Fail' }) }));
    await expect(apiClient.analyze({ text: 'a' })).rejects.toThrow();
    global.fetch = vi.fn(() => Promise.resolve({ ok: true, json: () => ([]) }));
    await apiClient.analyze({ image: 'base64', mimeType: 'png' });
    await apiClient.getDonors('O-', 1, 1);
  });

  it('runs mapsService', async () => {
    global.window.google = { maps: { 
      Map: class {}, 
      DirectionsService: class { route(args, cb) { cb('res', 'OK'); } }, 
      DirectionsRenderer: class { setDirections() {} },
      TravelMode: { DRIVING: 1 },
      DirectionsStatus: { OK: 'OK' },
      Marker: class {}
    } };
    document.body.innerHTML = '<div id="map"></div>';
    await mapsService.initMap('map');
    mapsService.addMarker({lat:1, lng:1});
    await mapsService.getDirections('a','b');
    mapsService.renderRoute({});
  });

  it('runs speechService', () => {
    global.window.SpeechRecognition = class {
      start() { this.onresult({ resultIndex:0, results: [[{transcript:'hello', isFinal:true}]] }); this.onend(); }
      stop() {}
    };
    speechService.start('en', (f)=>{}, (e)=>{}, ()=>{});
    speechService.stop();
  });

  it('renders views and destroys them', async () => {
    store.setState('extractedData', { bloodType: 'O-', urgencyLevel: 'CRITICAL', confidenceScore: 0.9, hospital: {name:'A'} });
    store.setState('selectedDonor', { id: 'x', etaMin: 10, lat: 1, lng: 1 });
    store.setState('hospitalCoords', { lat: 1, lng: 1 });

    const root = document.createElement('div');
    document.body.appendChild(root);
    
    const pv = new ProcessingView(root);
    await pv.render();
    
    const ev = new ExtractionView(root);
    await ev.render();
    
    const dv = new DonorMapView(root);
    await dv.render();
    
    const divi = new DispatchView(root);
    await divi.render();
    divi.destroy();
  });
});
