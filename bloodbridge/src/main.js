import '../styles/main.css';
import { Router } from './router.js';
import { Header } from './components/Header.js';
import { DevPanel } from './components/DevPanel.js';
import { Toast } from './components/Toast.js';
import { store } from './state/store.js';

document.addEventListener('DOMContentLoaded', () => {
  const appElement = document.getElementById('app');
  
  // Render layout frame
  appElement.innerHTML = `
    ${Header()}
    <main id="router-view" class="container"></main>
    <div id="dev-panel-container"></div>
    <div id="toast-container"></div>
  `;

  document.getElementById('dev-panel-container').innerHTML = DevPanel();
  
  // Initialize Toast
  Toast.init();
  
  // Initialize Router
  const router = new Router(document.getElementById('router-view'));
  
  // Listen to state changes to navigate
  store.subscribe('currentView', (viewName) => {
    router.navigate(viewName);
  });
  
  // Start app
  store.setState('currentView', 'IntakeView');
  
  // Initialize DevPanel after DOM load
  setTimeout(() => {
    const devMod = import('./components/DevPanel.js');
    devMod.then(m => m.DevPanelLogic.init());
  }, 100);
});
