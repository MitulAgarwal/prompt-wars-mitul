let mapInstance = null;
let markerClusterer = null;
let directionsService = null;
let directionsRenderer = null;

export const mapsService = {
  async initMap(elementId, center = { lat: 13.0827, lng: 80.2707 }) {
    if (window.google && window.google.maps) {
      return this._createMap(elementId, center);
    }

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      // Always fallback gracefully if no key 
      const apiKey = import.meta.env?.VITE_MAPS_API_KEY || 'AIzaSyMockKeyForDev';
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve(this._createMap(elementId, center));
      script.onerror = () => reject(new Error('Maps failed to load'));
      document.head.appendChild(script);
    });
  },

  _createMap(elementId, center) {
    const el = document.getElementById(elementId);
    if (!el) return null;
    
    // Aubreygine dark style preset
    const aubergineStyle = [
      { elementType: "geometry", stylers: [{ color: "#1d2c4d" }] },
      { elementType: "labels.text.fill", stylers: [{ color: "#8ec3b9" }] },
      { elementType: "labels.text.stroke", stylers: [{ color: "#1a3646" }] },
      { featureType: "water", elementType: "geometry", stylers: [{ color: "#0e1626" }] }
      // simplified for length limits
    ];

    mapInstance = new window.google.maps.Map(el, {
      center,
      zoom: 12,
      styles: window.google.maps.MapTypeId ? aubergineStyle : [],
      disableDefaultUI: true,
      zoomControl: true,
      backgroundColor: '#0A0A0F'
    });

    directionsService = new window.google.maps.DirectionsService();
    directionsRenderer = new window.google.maps.DirectionsRenderer({
      map: mapInstance,
      suppressMarkers: true,
      polylineOptions: {
        strokeColor: '#00F5FF',
        strokeWeight: 4,
        strokeOpacity: 0.8
      }
    });

    return mapInstance;
  },
  
  addMarker(position, options = {}) {
    if (!mapInstance) return null;
    return new window.google.maps.Marker({
      position,
      map: mapInstance,
      ...options
    });
  },

  async getDirections(origin, destination, mode = 'DRIVING') {
    if (!directionsService) return;
    return new Promise((resolve, reject) => {
      directionsService.route(
        {
          origin,
          destination,
          travelMode: window.google.maps.TravelMode[mode],
        },
        (result, status) => {
          if (status === window.google.maps.DirectionsStatus.OK) {
            resolve(result);
          } else {
            console.error('Directions request failed due to ' + status);
            reject(status);
          }
        }
      );
    });
  },

  renderRoute(directionsResult) {
    if (directionsRenderer) {
      directionsRenderer.setDirections(directionsResult);
    }
  }
};
