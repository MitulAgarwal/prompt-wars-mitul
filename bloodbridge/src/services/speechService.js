export const speechService = {
  recognition: null,
  
  init() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      return false;
    }
    
    this.recognition = new SpeechRecognition();
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    return true;
  },

  start(langCode = 'en-US', onResult, onError, onEnd) {
    if (!this.recognition && !this.init()) {
      onError('Speech Recognition not supported in this browser.');
      return;
    }

    this.recognition.lang = langCode;
    
    this.recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      onResult(finalTranscript, interimTranscript);
    };

    this.recognition.onerror = (event) => {
      onError(event.error);
    };

    this.recognition.onend = () => {
      if (onEnd) onEnd();
    };

    this.recognition.start();
  },

  stop() {
    if (this.recognition) {
      this.recognition.stop();
    }
  }
};
