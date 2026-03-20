# BloodBridge 🩸
> Real-time blood donation emergency matchmaker powered by Gemini AI

## The Problem
Finding the right blood type during emergencies is chaotic and time-critical. Requests are scattered across WhatsApp, containing unstructured, multi-lingual data that delays action. 

## How It Works
```
[Emergency WhatsApp Text/Voice/Image] 
       │
      (1)
       ▼
[BloodBridge Intake]
       │
      (2)
       ▼
[Gemini 1.5 Flash] ──(Extract & Format)──> [Structured JSON]
       │                                         │
      (3)                                       (4)
       ▼                                         ▼
[Donor Match & Ranking] ◄── [Donor DB]    [Google Maps UI]
       │                                         │
      (5)                                       (6)
       ▼                                         ▼
[Dispatch Alert to Donor]                  [Live ETA Tracking]
```

## Live Demo
(Coming soon)

## Architecture Diagram
```
Client (Vite/React-ish Vanilla JS) 
  │
  ├── Views & Components (State Managed via Observer)
  ├── Google Maps JS API (UI Plotting)
  └── Web Speech API (Voice Input)
  │
  ▼
Server (Express) [Cloud Run deployed]
  │
  ├── Middleware (Helmet, Rate Limit, Sanitizer)
  ├── Routes (/api/analyze, /api/donors)
  └── Services
       ├── Gemini API integration (Google AI SDK)
       └── Donor Match (O(n log n) Algorithm)
```

## Google Services Used
- **Gemini 1.5 Flash**: Lightning fast multimodal extraction from unstructured emergency reports.
- **Google Maps JS API**: Visualizing proximity and hospital locations.
- **Google Places API**: Autocomplete for hospital names.
- **Google Directions API**: Route and ETA for donor to hospital visualization.
- **Google Cloud Run**: Serverless deployment, highly scalable out-of-the-box.
- **Google Fonts**: Custom styling with Orbitron and DM Sans.

## Setup & Local Development
1. Clone the repository.
2. Ensure you have Node 20+ installed.
3. Run `npm install`
4. Copy `.env.example` to `.env` and fill in keys.
5. Run `npm run dev`

## Environment Variables
| Variable | Description |
|---|---|
| GEMINI_API_KEY | Key for Google AI Studio to run Gemini 1.5 Flash |
| MAPS_API_KEY | Maps Javascript API Key |
| NODE_ENV | Should be `production` or `development` |
| PORT | Default `8080` for backend API |
| MOCK_MODE | `true` or `false` (Bypasses external API calls for local testing) |

## Deploy to Google Cloud Run
1. Authenticate with `gcloud auth login` and `gcloud config set project [YOUR_PROJECT_ID]`.
2. Add secrets: `echo -n "key" | gcloud secrets create gemini-api-key --data-file=-`.
3. Submit build and deploy:
   `gcloud run deploy bloodbridge --source . --region asia-south1 --allow-unauthenticated --set-env-vars=NODE_ENV=production --set-secrets=GEMINI_API_KEY=gemini-api-key:latest,MAPS_API_KEY=maps-api-key:latest`

## Running Tests
Run unit and integration tests with:
`npm test`
For coverage reporting:
`npm run test:coverage`

## Security Considerations
- All unstructured text runs through HTML Sanitization on the server.
- The Gemini API Key is only exposed server-side and uses Google Secret Manager in production.
- Personally Identifiable Information (PII) like phone numbers and names are masked in the UI.

## Accessibility Statement
This app meets WCAG 2.1 AA specifications. It provides an aria-live framework, keyboard accessible Modals with focus trapping, high contrast neon styling over space-black backgrounds, and `prefers-reduced-motion` responsive animations.

## Blood Type Compatibility Matrix
- O- : Universal Donor
- AB+ : Universal Recipient
- Detailed mappings available within `/src/utils/bloodCompatibility.js`

## Hackathon Notes
Built as a submission representing production-ready code with secure, robust infrastructure natively utilizing Google services.
