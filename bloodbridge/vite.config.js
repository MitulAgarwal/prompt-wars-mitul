import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['@google/generative-ai'],
          maps: ['./src/services/mapsService.js', './src/views/DonorMapView.js', './src/views/DispatchView.js'],
          core: ['./src/utils/bloodCompatibility.js', './src/utils/sanitizer.js', './src/utils/piiMasker.js']
        }
      }
    }
  }
});
