import { IntakeView } from './views/IntakeView.js';
import { ProcessingView } from './views/ProcessingView.js';
import { ExtractionView } from './views/ExtractionView.js';
import { DonorMapView } from './views/DonorMapView.js';
import { DispatchView } from './views/DispatchView.js';
import { announceToScreenReader } from './utils/accessibility.js';

export class Router {
  constructor(rootElement) {
    this.root = rootElement;
    this.routes = {
      'IntakeView': IntakeView,
      'ProcessingView': ProcessingView,
      'ExtractionView': ExtractionView,
      'DonorMapView': DonorMapView,
      'DispatchView': DispatchView,
    };
    this.currentViewInstance = null;
  }

  async navigate(viewName) {
    if (!this.routes[viewName]) {
      console.error(`View ${viewName} not found.`);
      return;
    }
    
    // Cleanup old view
    if (this.currentViewInstance && this.currentViewInstance.destroy) {
      this.currentViewInstance.destroy();
    }
    
    // Announce to screen reader
    announceToScreenReader(`Navigated to ${viewName.replace('View', '')} screen`);
    
    // Initialize new view
    const ViewClass = this.routes[viewName];
    this.currentViewInstance = new ViewClass(this.root);
    await this.currentViewInstance.render();
  }
}
