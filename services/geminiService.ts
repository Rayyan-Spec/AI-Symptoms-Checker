
import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";
import { SymptomRecord, DiagnosisResult, MedicationSuggestion } from "../types";

// Note: GoogleGenAI instances are created per-call to ensure they use the correct API key.

export const analyzeSymptoms = async (record: SymptomRecord): Promise<DiagnosisResult> => {
  // Always initialize right before use with process.env.API_KEY
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const textPrompt = `
    You are an expert AI Medical Diagnostic Assistant. Perform a comprehensive medical triage analysis.
    
    PATIENT PROFILE:
    - Age: ${record.age}
    - Gender: ${record.gender}
    - Primary Symptoms: ${record.description}
    - Duration: ${record.duration}
    - Self-Reported Severity: ${record.severity}
    - RELEVANT HISTORY (Conditions/Meds): ${record.additionalInfo || 'None reported'}

    ${record.imageUrl ? "VISUAL EVIDENCE ATTACHED: Please carefully inspect the provided image. Look for clinical signs such as erythema, edema, lesions, pustules, discoloration, or specific patterns of inflammation." : "No visual evidence provided."}

    CRITICAL SAFETY CHECK:
    If you suggest any medications, you MUST check if they interact with the patient's "RELEVANT HISTORY".
    
    REQUIREMENTS FOR MEDICATIONS:
    For each medication suggested, provide:
    1. name
    2. type (OTC/Prescription)
    3. purpose
    4. safetyWarning (General)
    5. interactionWarning (Specific to patient history if applicable)
    6. conflictingHistoryItems (Array of specific keywords or phrases from the "RELEVANT HISTORY" text that triggered this warning)
    7. sideEffects (Array of 3-4 common ones)
    8. dosage (Standard adult dosage if OTC)
    9. administration (e.g., "Take with food", "Morning only")

    RESPONSE FORMAT (JSON):
    {
      "potentialConditions": [
        {
          "name": "Condition Name",
          "likelihood": "Low | Medium | High",
          "description": "Clinical description",
          "commonSymptoms": ["Symptom A"],
          "urgency": "Routine | Urgent | Emergency",
          "recommendedSpecialist": "e.g., GP"
        }
      ],
      "overallSummary": "A concise expert overview.",
      "recommendedNextSteps": ["Instruction 1"],
      "medicationSuggestions": [
        {
          "name": "Medication Class",
          "type": "OTC",
          "purpose": "What this helps with",
          "safetyWarning": "Warning",
          "interactionWarning": "Warning if interaction found",
          "conflictingHistoryItems": ["Specific Med Name", "Specific Condition"],
          "sideEffects": ["Nausea", "Drowsiness"],
          "dosage": "500mg every 6 hours",
          "administration": "Take with a full glass of water"
        }
      ],
      "disclaimer": "Standard medical AI disclaimer."
    }
  `;

  const parts: any[] = [{ text: textPrompt }];

  if (record.imageUrl) {
    try {
      const [header, base64Data] = record.imageUrl.split(',');
      const mimeType = header.split(';')[0].split(':')[1];
      parts.push({
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      });
    } catch (e) {
      console.error("Image processing error", e);
    }
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: { parts },
    config: {
      responseMimeType: 'application/json',
      temperature: 0.1,
      thinkingConfig: { thinkingBudget: 12000 }
    }
  });

  const resultStr = response.text || '{}';
  return JSON.parse(resultStr);
};

export const findLocalCare = async (lat: number, lng: number, conditionType: string) => {
  // Always initialize right before use with process.env.API_KEY
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Find the nearest hospitals, emergency rooms, and medical centers capable of handling ${conditionType}. 
    Provide a list of the facilities, including their full addresses and contact phone numbers. 
    Format the response as a clear directory for someone in a medical crisis.`,
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: {
        retrievalConfig: {
          latLng: {
            latitude: lat,
            longitude: lng
          }
        }
      }
    }
  });

  return {
    text: response.text,
    sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
  };
};

export const generateMedicationVoiceAssistant = async (meds: MedicationSuggestion[]): Promise<string> => {
  // Always initialize right before use with process.env.API_KEY
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    You are a professional medical assistant. Please read out these medication suggestions clearly.
    For each one, state its name and purpose. 
    Crucially, if there is an interaction warning, read it with high emphasis.
    End with a reminder to always consult a professional.
    
    Medications:
    ${meds.map(m => `- ${m.name}: ${m.purpose}. Safety: ${m.safetyWarning}. ${m.interactionWarning ? `CRITICAL INTERACTION WARNING: ${m.interactionWarning}` : ''}`).join('\n')}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("No audio data received");
  return base64Audio;
};
