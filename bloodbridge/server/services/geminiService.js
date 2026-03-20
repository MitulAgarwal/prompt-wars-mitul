/**
 * SECURITY: Gemini API key never exposed to client.
 * All Gemini calls proxied through this server module.
 * Key loaded from Google Secret Manager via Secret Manager client library
 * or process.env.GEMINI_API_KEY (set via Cloud Run --set-secrets)
 */
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const SYSTEM_PROMPT = `You are a medical emergency data extraction 
assistant for BloodBridge, a blood donation coordination platform operating 
in India. Extract structured information from emergency blood requests 
in any Indian language or English. Always respond with valid JSON only — 
no markdown, no explanation, no preamble. If blood type is ambiguous or 
unclear, set bloodType to "UNCONFIRMED" — never guess. Patient safety 
is the highest priority.`;

const buildUserPrompt = (input) => `
Extract blood donation emergency details from this input and return JSON:
{
  "bloodType": "A+|A-|B+|B-|AB+|AB-|O+|O-|UNCONFIRMED",
  "hospital": { "name": "string|null", "city": "string|null", "address": "string|null" },
  "department": "string|null",
  "patientId": "string|null",
  "unitsNeeded": "number|null",
  "urgencyLevel": "CRITICAL|URGENT|STANDARD",
  "timeWindowHours": "number|null",
  "contactPerson": "string|null",
  "contactPhone": "string|null",
  "detectedLanguage": "string",
  "confidenceScore": "number",
  "additionalNotes": "string|null"
}
Input: ${input}`;

/**
 * Parse JSON safely in try/catch and validate output
 */
export const validateGeminiResponse = (rawResponse) => {
  try {
    const text = rawResponse.replace(/```json/g, '').replace(/```/g, '').trim();
    const data = JSON.parse(text);
    
    const validBloodTypes = ['A+','A-','B+','B-','AB+','AB-','O+','O-','UNCONFIRMED'];
    if (!validBloodTypes.includes(data.bloodType)) {
      data.bloodType = 'UNCONFIRMED';
    }
    
    const validUrgency = ['CRITICAL','URGENT','STANDARD'];
    if (!validUrgency.includes(data.urgencyLevel)) {
      data.urgencyLevel = 'STANDARD';
    }
    
    if (typeof data.confidenceScore === 'number') {
      data.confidenceScore = Math.max(0, Math.min(1, data.confidenceScore));
    } else {
      data.confidenceScore = 0.5;
    }
    
    return data;
  } catch (error) {
    throw new Error('Failed to parse Gemini response as JSON');
  }
};

const getModel = () => {
    const key = process.env.GEMINI_API_KEY;
    if(!key) throw new Error("GEMINI_API_KEY not set");
    const genAI = new GoogleGenerativeAI(key);
    return genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
};

/**
 * Calls Gemini 1.5 Flash via @google/generative-ai SDK
 * @param {string} sanitizedInput - Sanitize user text input
 * @returns {object} Validated JSON object
 * @throws {Error} Throws if analysis fails
 */
export const analyzeText = async (sanitizedInput) => {
  const model = getModel();
  const result = await model.generateContent([
    { text: SYSTEM_PROMPT },
    { text: buildUserPrompt(sanitizedInput) }
  ]);
  const response = result.response.text();
  return validateGeminiResponse(response);
};

/**
 * Gemini Vision with inline image part
 * @param {string} base64Data 
 * @param {string} mimeType 
 * @returns {object}
 */
export const analyzeImage = async (base64Data, mimeType) => {
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedMimeTypes.includes(mimeType)) {
    throw new Error('Invalid mime type. Only JPG, PNG, WEBP allowed.');
  }

  // Base64 string decode check size roughly (if length * 0.75 > 10MB)
  if (base64Data.length * 0.75 > 10 * 1024 * 1024) {
    throw new Error('Image size exceeds 10MB limit');
  }

  const model = getModel();
  const imagePart = {
    inlineData: {
      data: base64Data.replace(/^data:image\/\w+;base64,/, ""), // ensure raw base64
      mimeType
    }
  };

  const result = await model.generateContent([
    { text: SYSTEM_PROMPT },
    { text: buildUserPrompt("Analyze this image for blood emergency details.") },
    imagePart
  ]);
  
  const response = result.response.text();
  return validateGeminiResponse(response);
};
