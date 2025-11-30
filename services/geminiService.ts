import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY || ''; 

let client: GoogleGenAI | null = null;

if (API_KEY) {
  client = new GoogleGenAI({ apiKey: API_KEY });
}

// Helper to convert File/Blob to Base64
export const fileToGenerativePart = async (file: File | Blob) => {
  return new Promise<{ inlineData: { data: string; mimeType: string } }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64String,
          mimeType: file.type || 'image/jpeg',
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const generateChatResponse = async (history: { role: string, content: string }[], userMessage: string): Promise<string> => {
  if (!client) return "API Key missing. Please configure the API Key to use the AI Chat.";

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [{ text: userMessage }]
        }
      ],
      config: {
        systemInstruction: "You are CertBot, an advanced AI assistant for a Certificate Verification System. You help users understand how to verify documents, explain the security of blockchain hashing, and guide institutes on creating secure templates. Keep answers concise, professional, and helpful.",
      }
    });
    
    return response.text || "I'm having trouble processing that right now.";
  } catch (error) {
    console.error("Gemini Chat API Error:", error);
    return "I am currently offline. Please try again later.";
  }
};

interface ForensicResult {
  score: number;
  summary: string;
}

export const analyzeCertificateWithGemini = async (
  studentFile: File | Blob, 
  referenceFile: File | Blob | null,
  contextInfo: string
): Promise<ForensicResult> => {
  if (!client) {
    // Fallback for demo if no API key
    return {
      score: 85,
      summary: "API Key missing. Simulation Mode: The document appears to have consistent formatting, though a real AI check could not be performed."
    };
  }

  try {
    const parts: any[] = [];
    
    // 1. Add Student File (The suspect)
    const studentImagePart = await fileToGenerativePart(studentFile);
    parts.push(studentImagePart);

    let prompt = `Act as a Forensic Document Examiner. 
    Analyze the first image provided (the Student's Certificate). 
    Context: The document claims to be a ${contextInfo}.
    `;

    // 2. Add Reference File (The ground truth) if available
    if (referenceFile) {
      const referenceImagePart = await fileToGenerativePart(referenceFile);
      parts.push(referenceImagePart);
      prompt += `
      Compare it STRICTLY against the second image provided (the Official Master Reference). 
      Check for:
      1. Layout alignment discrepancies.
      2. Font consistency (type, size, weight).
      3. Logo placement and resolution.
      4. Signs of digital tampering (pixelation around text, mismatched backgrounds).
      `;
    } else {
      prompt += `
      I do not have a visual reference image, so analyze it for general signs of authenticity based on standard academic certificate norms:
      1. Professional typography.
      2. Clear, high-resolution seals.
      3. No obvious typos or alignment errors.
      `;
    }

    prompt += `
    RETURN JSON ONLY in this format:
    {
      "score": number, // 0 to 100 (0 = fake, 100 = authentic)
      "summary": "string" // A concise forensic report (max 3 sentences) highlighting specific visual findings.
    }
    `;

    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [
            ...parts,
            { text: prompt }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const result = JSON.parse(text) as ForensicResult;
    return result;

  } catch (error) {
    console.error("Gemini Vision API Error:", error);
    return {
      score: 0,
      summary: "AI Forensic Analysis failed due to a technical error. Please ensure the API Key is valid and images are clear."
    };
  }
};