
import { GoogleGenAI, Type } from "@google/genai";

export const analyzeVideoTask = async (taskName: string, videoBase64: string, mimeType: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Determine Protocol based on task name
  const isSquat = taskName.toLowerCase().includes('squat');
  const isPlank = taskName.toLowerCase().includes('plank') || taskName.toLowerCase().includes('sit') || taskName.toLowerCase().includes('hold');
  const isJump = taskName.toLowerCase().includes('jump');
  const isPushup = taskName.toLowerCase().includes('push');

  const prompt = `
    DETERMINISTIC BIOMECHANICAL AUDIT (V9.0 - HIGH-FREQUENCY DETECTION)
    Target Task: "${taskName}"

    SYSTEM INSTRUCTION:
    You are a professional sports scout and biomechanical engineer. 
    You must count EVERY repetition that shows a clear downward and upward phase. 
    Do not be overly punitive on perfect angles if the effort and range of motion are evident. 
    If a user performs 10 pushups quickly, do not merge them into fewer reps.

    1. TEMPORAL SCANNING PROTOCOL:
    - Divide the video into 0.25-second segments mentally.
    - Track the Y-coordinate of the Shoulders (Pushups) or Hips (Squats).
    - A rep is defined by a complete cycle: High Position -> Lowering Phase -> Bottom Peak -> Ascent Phase -> Return to High Position.

    2. BIOMECHANICAL TOLERANCES:
    ${isPushup ? `
    [PUSH-UP DETECTION]
    - START: Elbows unlocked, torso off the ground.
    - DEPTH: Significant vertical drop of the shoulders (min 25% of arm length). Elbow angle reduction of at least 40 degrees from start.
    - LOCKOUT: Return to the initial shoulder height (within 10% tolerance).
    - NOTE: Even if the user doesn't hit a perfect 90 degrees, if they descend significantly and push back up, COUNT IT.` : ''}
    
    ${isSquat ? `
    [SQUAT DETECTION]
    - START: Standing position, knees extended.
    - DEPTH: Hips descend significantly toward the floor.
    - FINISH: Return to full standing height.
    - NOTE: Fast squats often involve a "bounce" at the bottom; ensure this is captured as one distinct rep.` : ''}

    ${isPlank ? `
    [STABILITY DETECTION]
    - Track: Shoulder, Hip, Ankle.
    - Constraint: Deviation from a straight line < 20 degrees.
    - Result: Total stable duration.` : ''}

    3. ERROR RECOVERY:
    - If you are currently counting 7 but the user claims 10, look for "micro-reps" or fast transitions where the lockout is brief. 
    - Ensure your temporal log accounts for the total duration of the video.

    OUTPUT JSON ONLY:
    {
      "count": number,
      "rpm": number,
      "valid": boolean,
      "speedCategory": "SLOW" | "MODERATE" | "FAST",
      "staminaLevel": "LOW" | "MEDIUM" | "HIGH",
      "strengthLevel": "BEGINNER" | "INTERMEDIATE" | "ADVANCED",
      "logic": "Detailed chronological list of reps. Example: 'Rep 1 at 1.2s, Rep 2 at 2.5s...'. Explain any form issues specifically.",
      "subMetrics": {
        "speed": number (0-100),
        "stamina": number (0-100),
        "strength": number (0-100)
      }
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview", // Multimodal temporal reasoning supported by API key
      contents: {
        parts: [
          { inlineData: { data: videoBase64, mimeType } },
          { text: prompt }
        ]
      },
      config: {
        thinkingConfig: { thinkingBudget: 4000 }, // Added reasoning budget for counting accuracy
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            count: { type: Type.NUMBER },
            rpm: { type: Type.NUMBER },
            valid: { type: Type.BOOLEAN },
            speedCategory: { type: Type.STRING },
            staminaLevel: { type: Type.STRING },
            strengthLevel: { type: Type.STRING },
            logic: { type: Type.STRING },
            subMetrics: {
              type: Type.OBJECT,
              properties: {
                speed: { type: Type.NUMBER },
                stamina: { type: Type.NUMBER },
                strength: { type: Type.NUMBER }
              },
              required: ["speed", "stamina", "strength"]
            }
          },
          required: ["count", "rpm", "valid", "speedCategory", "staminaLevel", "strengthLevel", "logic", "subMetrics"]
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Multi-Protocol Analysis Error:", error);
    return null;
  }
};

export const verifyCertificate = async (imageBase64: string, mimeType: string, meta: any) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    Verify this sports certificate.
    User provided details: Sport: ${meta.sport}, Level: ${meta.level}, Year: ${meta.year}.
    
    Tasks:
    1. Extract OCR text.
    2. Check layout consistency.
    3. Detect tampering.
    
    Output JSON ONLY:
    {
      "verified": boolean,
      "confidence": number,
      "extractedData": {
        "sport": "string",
        "level": "string",
        "year": "string",
        "id": "string"
      },
      "fraudFlag": boolean,
      "logic": "string"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { inlineData: { data: imageBase64, mimeType } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json"
      }
    });
    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Cert Analysis Error:", error);
    return null;
  }
};
