import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, RiskLevel } from "../types";

// Function to get API key from environment
const getApiKey = (): string => {
  // Try multiple ways to get the API key
  const key = (process.env as any).GEMINI_API_KEY || 
              (process.env as any).API_KEY ||
              (import.meta.env as any).VITE_GEMINI_API_KEY;
  
  if (!key || key === 'PLACEHOLDER_API_KEY') {
    console.error('GEMINI_API_KEY not found. Please set it in your .env.local file.');
    return '';
  }
  return key;
};

const SYSTEM_INSTRUCTION = `
You are an expert medical assistant and chronic care analyst. 
Your task is to:
1. Accurately transcribe handwritten or printed medical notes from images.
2. Extract structured clinical data (vitals, medications).
3. Analyze the data to identify chronic health patterns (e.g., hypertension trends, diabetes risks).
4. Assign a risk level and provide actionable recommendations.
`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    rawTranscription: { type: Type.STRING, description: "Full transcription of the note" },
    patientName: { type: Type.STRING, description: "Extracted patient name or 'Unknown'" },
    visitDate: { type: Type.STRING, description: "Date of visit (YYYY-MM-DD) or current date" },
    vitals: {
      type: Type.OBJECT,
      properties: {
        systolicBP: { type: Type.NUMBER, description: "Systolic Blood Pressure" },
        diastolicBP: { type: Type.NUMBER, description: "Diastolic Blood Pressure" },
        heartRate: { type: Type.NUMBER, description: "Heart Rate in BPM" },
        weightKg: { type: Type.NUMBER, description: "Weight in Kg" },
        bloodSugar: { type: Type.NUMBER, description: "Blood Sugar/Glucose level mg/dL" },
      },
      required: ["systolicBP", "diastolicBP"]
    },
    medications: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          dosage: { type: Type.STRING },
          frequency: { type: Type.STRING }
        }
      }
    },
    detectedPatterns: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Health patterns identified, e.g., 'Rising blood pressure trend'"
    },
    riskLevel: { 
      type: Type.STRING, 
      enum: ["Low", "Medium", "High"] 
    },
    recommendations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Clinical suggestions based on data"
    }
  },
  required: ["rawTranscription", "vitals", "riskLevel", "detectedPatterns", "recommendations"]
};

export const analyzeMedicalNote = async (base64Image: string, mimeType: string): Promise<AnalysisResult> => {
  try {
    // Get API key and initialize client
    const apiKey = getApiKey();
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set. Please set it in your .env.local file.");
    }

    // Initialize with v1 API version (default is v1beta which doesn't have these models)
    const ai = new GoogleGenAI({ 
      apiKey,
      apiVersion: 'v1'  // Use stable v1 API instead of v1beta
    });

    console.log("Starting analysis with Gemini API...");
    console.log("Image MIME type:", mimeType);
    console.log("Base64 length:", base64Image.length);
    console.log("API Key present:", apiKey ? "Yes" : "No");

    // First, try to list available models to see what's actually available
    let availableModels: string[] = [];
    try {
      const modelsList = await ai.models.list();
      // Handle different response formats
      if (Array.isArray(modelsList)) {
        availableModels = modelsList.map((m: any) => m.name || m).filter((name: string) => 
          name && typeof name === 'string' && name.includes('gemini')
        );
      } else if (modelsList && typeof modelsList === 'object') {
        // If it's an object with models property
        const models = (modelsList as any).models || [];
        availableModels = models.map((m: any) => m.name || m).filter((name: string) => 
          name && typeof name === 'string' && name.includes('gemini')
        );
      }
      if (availableModels.length > 0) {
        console.log("Available models:", availableModels);
      }
    } catch (listError) {
      console.warn("Could not list models, will try common model names:", listError);
    }

    // Use the correct model - try different model names
    let modelName = 'gemini-2.5-flash';
    let response;
    let lastError: any = null;
    
    // Try multiple models in order - use latest supported models (gemini-2.5 series)
    // Older models like gemini-1.5-pro are deprecated
    const modelsToTry = availableModels.length > 0 
      ? availableModels.slice(0, 3)
      : ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-1.5-flash', 'gemini-pro'];
    
    for (const model of modelsToTry) {
      try {
        console.log(`Trying model: ${model}`);
        
        // First try with structured output (if supported)
        try {
          response = await ai.models.generateContent({
            model: model,
            contents: [
              {
                inlineData: {
                  mimeType: mimeType,
                  data: base64Image
                }
              },
              {
                text: "Analyze this medical note image. First, transcribe all the handwritten or printed text you see. Then extract structured clinical data including vitals (blood pressure, heart rate, weight, glucose), medications, patient name, and visit date. If a vital is missing in the text, set it to 0. Detect patterns assuming this is a follow-up visit for a chronic condition. Return the response as a valid JSON object with the following structure: {rawTranscription: string, patientName: string, visitDate: string (YYYY-MM-DD), vitals: {systolicBP: number, diastolicBP: number, heartRate: number, weightKg: number, bloodSugar: number}, medications: [{name: string, dosage: string, frequency: string}], detectedPatterns: [string], riskLevel: 'Low'|'Medium'|'High', recommendations: [string]}"
              }
            ],
            systemInstruction: SYSTEM_INSTRUCTION,
            responseMimeType: "application/json",
            responseSchema: RESPONSE_SCHEMA,
            temperature: 0.2
          });
        } catch (schemaError: any) {
          // If structured output fails, try without it
          console.log(`Structured output not supported, trying without schema...`);
          response = await ai.models.generateContent({
            model: model,
            contents: [
              {
                inlineData: {
                  mimeType: mimeType,
                  data: base64Image
                }
              },
              {
                text: "Analyze this medical note image. First, transcribe all the handwritten or printed text you see. Then extract structured clinical data including vitals (blood pressure, heart rate, weight, glucose), medications, patient name, and visit date. If a vital is missing in the text, set it to 0. Detect patterns assuming this is a follow-up visit for a chronic condition. Return ONLY a valid JSON object (no markdown, no code blocks) with this exact structure: {\"rawTranscription\": \"...\", \"patientName\": \"...\", \"visitDate\": \"YYYY-MM-DD\", \"vitals\": {\"systolicBP\": number, \"diastolicBP\": number, \"heartRate\": number, \"weightKg\": number, \"bloodSugar\": number}, \"medications\": [{\"name\": \"...\", \"dosage\": \"...\", \"frequency\": \"...\"}], \"detectedPatterns\": [\"...\"], \"riskLevel\": \"Low\"|\"Medium\"|\"High\", \"recommendations\": [\"...\"]}"
              }
            ],
            systemInstruction: SYSTEM_INSTRUCTION,
            temperature: 0.2
          });
        }
        
        modelName = model;
        console.log(`Successfully used model: ${model}`);
        break;
      } catch (error: any) {
        console.log(`Model ${model} failed:`, error?.message);
        lastError = error;
        continue;
      }
    }
    
    if (!response) {
      throw new Error(`All models failed. Last error: ${lastError?.message || 'Unknown error'}`);
    }

    console.log("Received response from Gemini");

    const text = response.text;
    if (!text) {
      console.error("No text in response:", response);
      throw new Error("No response text from Gemini API");
    }

    console.log("Response text length:", text.length);
    console.log("Response preview:", text.substring(0, 200));

    let data;
    try {
      // Try to extract JSON from response (might be wrapped in markdown code blocks)
      let jsonText = text.trim();
      
      // Remove markdown code blocks if present
      if (jsonText.startsWith('```json')) {
        jsonText = jsonText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (jsonText.startsWith('```')) {
        jsonText = jsonText.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }
      
      // Try to find JSON object in the text if it's not pure JSON
      const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        jsonText = jsonMatch[0];
      }
      
      data = JSON.parse(jsonText);
    } catch (parseError) {
      console.error("Failed to parse JSON response. Raw text:", text);
      console.error("Parse error:", parseError);
      throw new Error(`Invalid JSON response from Gemini API. Response: ${text.substring(0, 200)}...`);
    }
    
    // Validate required fields
    if (!data.rawTranscription) {
      console.warn("No rawTranscription in response");
      data.rawTranscription = "Unable to extract text from image.";
    }
    if (!data.vitals) {
      console.warn("No vitals in response");
      data.vitals = { systolicBP: 0, diastolicBP: 0, heartRate: 0, weightKg: 0, bloodSugar: 0 };
    }
    if (!data.patientName) {
      data.patientName = "Unknown";
    }
    if (!data.visitDate) {
      data.visitDate = new Date().toISOString().split('T')[0];
    }
    if (!data.medications) {
      data.medications = [];
    }
    if (!data.detectedPatterns) {
      data.detectedPatterns = [];
    }
    if (!data.recommendations) {
      data.recommendations = [];
    }
    
    // Map string enum to typed enum safely
    let risk = RiskLevel.LOW;
    if (data.riskLevel === 'Medium') risk = RiskLevel.MEDIUM;
    if (data.riskLevel === 'High') risk = RiskLevel.HIGH;

    console.log("Analysis complete:", {
      patientName: data.patientName,
      riskLevel: risk,
      vitals: data.vitals
    });

    // Generate a unique ID - use crypto.randomUUID if available, otherwise use a fallback
    let uniqueId: string;
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      uniqueId = crypto.randomUUID();
    } else {
      // Fallback UUID generator
      uniqueId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
    }

    return {
      ...data,
      riskLevel: risk,
      id: uniqueId,
      timestamp: Date.now()
    };

  } catch (error: any) {
    console.error("Gemini Analysis Error Details:", error);
    const errorMessage = error?.message || "Unknown error occurred";
    const detailedMessage = errorMessage.includes("API_KEY") 
      ? errorMessage 
      : `Failed to analyze the medical note: ${errorMessage}. Please check the browser console for details.`;
    throw new Error(detailedMessage);
  }
};

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });
};