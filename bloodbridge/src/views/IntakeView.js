import { store } from '../state/store.js';
import { apiClient } from '../services/apiClient.js';
import { imageProcessor } from '../services/imageProcessor.js';
import { speechService } from '../services/speechService.js';
import { Toast } from '../components/Toast.js';
import { sanitizeText } from '../utils/sanitizer.js';

export class IntakeView {
  constructor(root) {
    this.root = root;
    this.isRecording = false;
  }

  async render() {
    this.root.innerHTML = `
      <div class="intake-view">
        <h2 class="orbitron text-center">EMERGENCY DISTRESS RECEIVER</h2>
        
        <div class="tabs">
          <button class="tab-btn active" data-tab="text">TEXT</button>
          <button class="tab-btn" data-tab="image">IMAGE</button>
          <button class="tab-btn" data-tab="voice">VOICE</button>
        </div>

        <div class="tab-content glass-panel">
          
          <div id="tab-text" class="tab-pane active">
            <textarea id="intake-textarea" class="fancy-input" 
              placeholder="Paste WhatsApp message, type urgency details, or describe situation in any language..."></textarea>
            <div class="textarea-footer">
              <span id="char-count" class="mono-text">0/2000</span>
              <button id="load-example" class="btn btn-secondary btn-sm">Load Example</button>
            </div>
          </div>

          <div id="tab-image" class="tab-pane" style="display:none;">
            <div id="drop-zone" class="drop-zone">
              <p>Drag and drop image here or click to upload</p>
              <p class="meta-text">JPG, PNG, WEBP (Max 10MB)</p>
              <input type="file" id="file-input" accept="image/jpeg, image/png, image/webp" hidden>
            </div>
            <div id="image-preview-container" style="display:none;">
              <img id="image-preview" src="" alt="Preview">
              <p id="file-size" class="mono-text"></p>
            </div>
          </div>

          <div id="tab-voice" class="tab-pane" style="display:none;">
            <div class="voice-controls">
              <select id="voice-lang">
                <option value="en-IN">English (India)</option>
                <option value="hi-IN">हिंदी (Hindi)</option>
                <option value="ta-IN">தமிழ் (Tamil)</option>
                <option value="te-IN">తెలుగు (Telugu)</option>
              </select>
              <button id="record-btn" class="record-btn">
                <span class="pulse-ring"></span>
                🎙️ RECORD
              </button>
              <div id="voice-timer" class="mono-text">00:00:00</div>
            </div>
            <div id="voice-transcript" class="transcript-box"></div>
          </div>

        </div>

        <button id="analyze-btn" class="btn btn-primary full-width analyze-btn orbitron">
          ANALYZE EMERGENCY →
        </button>
      </div>
    `;

    this._attachEvents();
  }

  _attachEvents() {
    const tabs = this.root.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        tabs.forEach(t => t.classList.remove('active'));
        e.target.classList.add('active');
        
        this.root.querySelectorAll('.tab-pane').forEach(p => p.style.display = 'none');
        this.root.querySelector(`#tab-${e.target.dataset.tab}`).style.display = 'block';
      });
    });

    const textarea = this.root.querySelector('#intake-textarea');
    const charCount = this.root.querySelector('#char-count');
    textarea.addEventListener('input', () => {
      charCount.textContent = `${textarea.value.length}/2000`;
    });

    this.root.querySelector('#load-example').addEventListener('click', () => {
      textarea.value = "அவசரம் அவசரம்! Apollo hospital Chennai ICU-ல என் அம்மாவுக்கு O negative blood வேணும். 2 units urgent. Room 412. Dr Meenakshi கிட்ட connect பண்ணுங்க. +91-9876543210.";
      textarea.dispatchEvent(new Event('input'));
    });

    const dropZone = this.root.querySelector('#drop-zone');
    const fileInput = this.root.querySelector('#file-input');
    const previewContainer = this.root.querySelector('#image-preview-container');
    const previewImg = this.root.querySelector('#image-preview');
    const sizeTxt = this.root.querySelector('#file-size');

    dropZone.addEventListener('click', () => fileInput.click());
    
    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (file) {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
          Toast.show('Invalid file type (JPG/PNG/WEBP only)', 'error');
          return;
        }
        
        try {
          const base64 = await imageProcessor.compress(file);
          previewImg.src = base64;
          previewContainer.style.display = 'block';
          dropZone.style.display = 'none';
          sizeTxt.textContent = `Image ready for processing`;
          
          this.currentImage = {
            data: base64,
            mimeType: file.type
          };
        } catch (err) {
          Toast.show('Image processing failed', 'error');
        }
      }
    });

    const recordBtn = this.root.querySelector('#record-btn');
    const langSel = this.root.querySelector('#voice-lang');
    const transcriptBox = this.root.querySelector('#voice-transcript');

    recordBtn.addEventListener('click', () => {
      if (this.isRecording) {
        speechService.stop();
        this.isRecording = false;
        recordBtn.classList.remove('recording');
        recordBtn.innerHTML = '<span class="pulse-ring"></span>🎙️ RECORD';
      } else {
        transcriptBox.textContent = '';
        const started = speechService.start(
          langSel.value,
          (final, interim) => {
            transcriptBox.textContent = final + interim;
            textarea.value = final; 
          },
          (err) => {
            Toast.show(`Speech error: ${err}`, 'error');
            this.isRecording = false;
            recordBtn.classList.remove('recording');
          },
          () => {
            this.isRecording = false;
            recordBtn.classList.remove('recording');
            recordBtn.innerHTML = '<span class="pulse-ring"></span>🎙️ RECORD';
          }
        );

        if (started !== false) {
          this.isRecording = true;
          recordBtn.classList.add('recording');
          recordBtn.textContent = '⏹ STOP';
        } else {
          Toast.show('Speech recognition not supported in this browser', 'error');
        }
      }
    });

    this.root.querySelector('#analyze-btn').addEventListener('click', async (e) => {
      const btn = e.target;
      const text = sanitizeText(textarea.value);

      if (!text && !this.currentImage) {
        Toast.show('Please provide text or an image input', 'error');
        return;
      }
      if (text.length > 2000) {
        Toast.show('Input too long (max 2000 chars)', 'error');
        return;
      }

      try {
        store.setState('rawInputData', { text, image: this.currentImage?.data, mimeType: this.currentImage?.mimeType });
        store.setState('currentView', 'ProcessingView'); 
      } catch (err) {
        Toast.show(err.message, 'error');
      }
    });
  }

  destroy() {
    if (this.isRecording) speechService.stop();
  }
}
