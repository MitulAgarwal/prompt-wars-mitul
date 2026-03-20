/**
 * Simple observer pattern state management.
 * No Redux/Zustand — intentionally minimal for bundle size.
 */
class Store {
  constructor() {
    this.state = {
      currentView: 'IntakeView',
      extractedData: null,
      donors: [],
      selectedDonor: null,
      hospitalCoords: null
    };
    this.listeners = {};
  }

  getState(key) {
    return key ? this.state[key] : this.state;
  }

  setState(key, value) {
    this.state[key] = value;
    this.notify(key, value);
  }

  subscribe(key, callback) {
    if (!this.listeners[key]) {
      this.listeners[key] = [];
    }
    this.listeners[key].push(callback);
    return () => {
      this.listeners[key] = this.listeners[key].filter(cb => cb !== callback);
    };
  }

  notify(key, value) {
    if (this.listeners[key]) {
      this.listeners[key].forEach(callback => callback(value));
    }
  }
}

export const store = new Store();
