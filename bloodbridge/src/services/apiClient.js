let abortController = null;

export const apiClient = {
  async analyze(data) {
    if (abortController) {
      abortController.abort();
    }
    abortController = new AbortController();

    const maxRetries = 2;
    let attempt = 0;

    while (attempt <= maxRetries) {
      try {
        const payload = data.image ? 
          { imageBase64: data.image, mimeType: data.mimeType } : 
          { text: data.text };

        const response = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: abortController.signal
        });

        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.error?.message || err.error || 'Analysis failed');
        }

        return await response.json();
      } catch (error) {
        if (error.name === 'AbortError') throw error;
        attempt++;
        if (attempt > maxRetries) {
          throw error;
        }
        await new Promise(res => setTimeout(res, 1000 * attempt)); // Exponential backoff
      }
    }
  },

  async getDonors(bloodType, lat, lng) {
    const params = new URLSearchParams();
    if (bloodType) params.append('bloodType', bloodType);
    if (lat) params.append('lat', lat);
    if (lng) params.append('lng', lng);
    
    const response = await fetch(`/api/donors?${params.toString()}`);
    if (!response.ok) throw new Error('Failed to fetch donors');
    return await response.json();
  }
};
