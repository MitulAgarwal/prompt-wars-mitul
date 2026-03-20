export const MOCK_RESPONSES = {
  "அவசரம்": {
    "bloodType": "O-",
    "hospital": { "name": "Apollo Hospitals", "city": "Chennai", "address": "Greams Road" },
    "department": "ICU",
    "patientId": "APL-2024-08847",
    "unitsNeeded": 2,
    "urgencyLevel": "CRITICAL",
    "timeWindowHours": 3,
    "contactPerson": "Dr. Meenakshi",
    "contactPhone": "+91-9876543210",
    "detectedLanguage": "Tamil",
    "confidenceScore": 0.95
  },
  "बहुत जरूरी है": {
    "bloodType": "B+",
    "hospital": { "name": "AIIMS", "city": "Delhi", "address": "Ansari Nagar" },
    "department": "Operation Theatre 3",
    "patientId": "AIIMS-B401",
    "unitsNeeded": 3,
    "urgencyLevel": "URGENT",
    "timeWindowHours": 6,
    "contactPerson": "Dr. Sharma",
    "contactPhone": "+91-9812345678",
    "detectedLanguage": "Hindi",
    "confidenceScore": 0.88
  },
  "Need blood urgently": {
    "bloodType": "UNCONFIRMED",
    "hospital": { "name": "City Hospital", "city": null, "address": null },
    "department": "Surgery",
    "patientId": null,
    "unitsNeeded": null,
    "urgencyLevel": "URGENT",
    "timeWindowHours": null,
    "contactPerson": "Reception Desk",
    "contactPhone": null,
    "detectedLanguage": "English",
    "confidenceScore": 0.40
  },
  "fallback": {
    "bloodType": "A+",
    "hospital": { "name": "General Hospital", "city": "Mumbai" },
    "department": "Emergency",
    "patientId": "GEN-001",
    "unitsNeeded": 1,
    "urgencyLevel": "STANDARD",
    "timeWindowHours": 24,
    "contactPerson": "Admin",
    "contactPhone": "1234567890",
    "detectedLanguage": "English",
    "confidenceScore": 0.5
  }
};
