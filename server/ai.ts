import { GoogleGenAI } from "@google/genai";

let ai: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (ai) return ai;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey === "") {
    console.warn("GEMINI_API_KEY is not configured. Falling back to local diagnostic processor.");
    return null;
  }
  try {
    ai = new GoogleGenAI({ apiKey });
    return ai;
  } catch (err) {
    console.error("Failed to initialize GoogleGenAI client:", err);
    return null;
  }
}

export interface DiagnosisResult {
  possibleDiagnosis: Array<{
    condition: string;
    probability: "Low" | "Medium" | "High";
    explanation: string;
  }>;
  precautionaryMeasures: string[];
  basicRecommendations: string[];
  urgencyLevel: "Low" | "Medium" | "High" | "Emergency";
  suggestedSpecialists: string[];
  speechResponseText: string;
}

// Fallback logic for offline or key-less operation
function runLocalFallback(symptomsText: string, language: string = "English"): DiagnosisResult {
  const query = symptomsText.toLowerCase();
  const isTamil = language.toLowerCase() === "tamil" || /[\u0B80-\u0BFF]/.test(symptomsText);

  let possibleDiagnosis: DiagnosisResult["possibleDiagnosis"] = [];
  let precautionaryMeasures: string[] = [];
  let basicRecommendations: string[] = [];
  let urgencyLevel: DiagnosisResult["urgencyLevel"] = "Low";
  let suggestedSpecialists: string[] = ["General Medicine"];
  let speechResponseText = "";

  if (query.includes("chest") || query.includes("heart") || query.includes("நெஞ்சு") || query.includes("இதயம்")) {
    possibleDiagnosis = [
      {
        condition: "Angina or Cardiovascular Spasm",
        probability: "Medium",
        explanation: "Chest tightness, pain or pressure can indicate oxygen restriction to the cardiac muscles."
      },
      {
        condition: "Acid Reflux (Gastroesophageal Reflux)",
        probability: "High",
        explanation: "Indigestion or chest acid irritation can closely mimic heart pain."
      }
    ];
    precautionaryMeasures = [
      "Avoid any immediate heavy physical exertion.",
      "Sit back up straight; do not lie down flat, which can aggravate reflux."
    ];
    basicRecommendations = [
      "Seek emergency clinical evaluation immediately to rule out cardiac emergencies.",
      "Consider checking blood pressure or taking an EKG if recommended by a physician."
    ];
    urgencyLevel = "Emergency";
    suggestedSpecialists = ["Cardiology", "General Medicine"];
    speechResponseText = isTamil 
      ? "நெஞ்சு வலி அவசர சிகிச்சையாக இருக்கலாம். தயவுசெய்து உடனடியாக மருத்துவரை அணுகவும். கடினமான வேலைகளைத் தவிர்க்கவும்."
      : "Chest paint might be critical. Please sit up, avoid any strain and contact our Cardiology specialists or call emergency services immediately.";
  } else if (query.includes("fever") || query.includes("temperature") || query.includes("allergy") || query.includes("allergy") || query.includes("காய்ச்சல்") || query.includes("வெப்பம்")) {
    possibleDiagnosis = [
      {
        condition: "Viral Fever (Influenza / Common Cold)",
        probability: "High",
        explanation: "Seasonal viral exposure triggering body immune defense systems."
      },
      {
        condition: "Allergic Rhinitis or Sinusitis",
        probability: "Medium",
        explanation: "Environmental allergen triggers prompting extreme histamine production."
      }
    ];
    precautionaryMeasures = [
      "Monitor body temperature regularly using a thermometer.",
      "Stay hydrated with lukewarm water and rest fully."
    ];
    basicRecommendations = [
      "Take Paracetamol as guided for fever reduction.",
      "Consult our Pediatrics or General Medicine specialists if fever persists over 3 days."
    ];
    urgencyLevel = "Medium";
    suggestedSpecialists = ["General Medicine", "Pediatrics"];
    speechResponseText = isTamil
      ? "உங்களுக்கு காய்ச்சலின் அறிகுறிகள் இருக்கலாம். நிறைய தண்ணீர் குடிக்கவும், ஓய்வெடுக்கவும். மூன்று நாட்களுக்கு மேல் நீடித்தால் மருத்துவரை பார்க்கவும்."
      : "You seem to indicate viral or allergic symptoms. Hydrate well, rest fully, and consult General Medicine if the temperature stays elevated.";
  } else if (query.includes("skin") || query.includes("rash") || query.includes("itch") || query.includes("தோல்") || query.includes("அரிப்பு")) {
    possibleDiagnosis = [
      {
        condition: "Contact Dermatitis or Mild Hives",
        probability: "High",
        explanation: "Localized skin inflammation triggered by plants, soaps, or cosmetic allergens."
      },
      {
        condition: "Eczema flare-up",
        probability: "Medium",
        explanation: "Chronic hyper-reactive dry skin inflammation responding to climate elements."
      }
    ];
    precautionaryMeasures = [
      "Avoid scratching the affected region to prevent secondary bacterial infection.",
      "Wash the area thoroughly with mild cold water and a soap-free cleanser."
    ];
    basicRecommendations = [
      "Apply localized calamine lotion or an over-the-counter soothing moisturizer.",
      "Take an oral antihistamine like Cetirizine if itching is intense."
    ];
    urgencyLevel = "Low";
    suggestedSpecialists = ["Dermatology"];
    speechResponseText = isTamil
      ? "தோலில் அரிப்பு அல்லது அலர்ஜி இருக்கலாம். அந்த இடத்தை கீற வேண்டாம். தோல் மருத்துவ நிபுணரை கலந்தாலோசிக்கவும்."
      : "Skin irritation may be contact dermatitis. Keep the area cool, avoid scratching, and schedule a consultation with our Dermatology specialist.";
  } else if (query.includes("headache") || query.includes("migraine") || query.includes("dizzy") || query.includes("தலைவலி") || query.includes("தலைசுற்றல்")) {
    possibleDiagnosis = [
      {
        condition: "Tension Headache",
        probability: "High",
        explanation: "Contraction of neck and scalp muscles often triggered by stress, screen strain, or fatigue."
      },
      {
        condition: "Migraine",
        probability: "Medium",
        explanation: "Neurological vascular dilation provoking pulsing unilateral headache, often with sensitivity to light."
      }
    ];
    precautionaryMeasures = [
      "Rest in a quiet, dark, and well-ventilated room.",
      "Avoid heavy screen time (phones, laptops) immediately."
    ];
    basicRecommendations = [
      "Practice deep slow breathing for stress reduction.",
      "Use cold or warm compresses on your forehead."
    ];
    urgencyLevel = "Medium";
    suggestedSpecialists = ["Neurology", "Psychiatry", "General Medicine"];
    speechResponseText = isTamil
      ? "உங்களுக்கு ஒற்றைத் தலைவலி அல்லது பதற்றத்தால் தலைவலி இருக்கலாம். அமைதியான இருட்டறையில் ஓய்வெடுக்கவும். திரைகளைப் பயன்படுத்துவதைத் தவிர்க்கவும்."
      : "This feels like tension headache or migraine. Please take a break from screens, rest in a darkened room, and hydrate.";
  } else {
    possibleDiagnosis = [
      {
        condition: "Undetermined Mild General Symptom",
        probability: "Medium",
        explanation: "The symptom profile is non-specific or requires clinical palpation to diagnose clearly."
      }
    ];
    precautionaryMeasures = [
      "Remain calm, monitor details of any pain, dizziness, or temperature changes."
    ];
    basicRecommendations = [
      "Keep a log of symptoms (duration, peak intensity, triggers).",
      "Consult with our General Medicine doctor for a baseline assessment."
    ];
    urgencyLevel = "Low";
    suggestedSpecialists = ["General Medicine"];
    speechResponseText = isTamil
      ? "உங்கள் அறிகுறிகளைப் பற்றி விரிவாக அறிய பொது மருத்துவரை அணுகவும். பதற்றமடையாமல் ஓய்வெடுங்கள்."
      : "Your symptoms look mild but non-specific. Please describe them further, or easily schedule a general medical check-up to talk to our online doctor.";
  }

  return {
    possibleDiagnosis,
    precautionaryMeasures,
    basicRecommendations,
    urgencyLevel,
    suggestedSpecialists,
    speechResponseText
  };
}

export async function analyzeSymptoms(symptomsText: string, language: string = "English"): Promise<DiagnosisResult> {
  const customClient = getGeminiClient();
  if (!customClient) {
    return runLocalFallback(symptomsText, language);
  }

  try {
    const prompt = `
    You are an extremely helpful, supportive, and empathetic clinical AI Medical Coordinator.
    Analyze the patient's symptoms thoroughly. Maintain professional, clear, and reassuring vocabulary.
    Explain options objectively but prepend a clear clinician disclaimer.

    Patient reported symptoms: "${symptomsText}"
    Preferred Language for response narration: ${language}

    Please return a JSON object ONLY, conforming to the exact schema defined below. Do not wrap the JSON in markdown blocks like \`\`\`json.
    
    JSON Schema structural definition:
    {
      "possibleDiagnosis": [
        {
          "condition": "Condition name",
          "probability": "Low" | "Medium" | "High",
          "explanation": "Brief context on how the symptoms align with this condition"
        }
      ],
      "precautionaryMeasures": ["Minimum 2 actionable, non-pharmacological caution points"],
      "basicRecommendations": ["Minimum 2 recovery or clinical check points"],
      "urgencyLevel": "Low" | "Medium" | "High" | "Emergency",
      "suggestedSpecialists": ["Array containing matching medical specialities like cardiology, pediatrics, general medicine, dermatology, neurology, orthopedic, gynecology, psychiatry"],
      "speechResponseText": "A gentle, comforting, vocally-narrated summary (2-3 sentences) written directly in the specified language (${language}) that the user can listen to via a Text-to-Speech system."
    }
    `;

    // Modern SDK generate content
    const response = await customClient.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [prompt],
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini API");
    }

    // Parse the JSON
    const parsed = JSON.parse(text);
    return parsed as DiagnosisResult;
  } catch (err) {
    console.error("Gemini API call failed, calling local diagnostic fallback instead:", err);
    return runLocalFallback(symptomsText, language);
  }
}
