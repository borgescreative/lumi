import { GoogleGenerativeAI } from "@google/generative-ai";
import { Message, MoodLog, Language } from "../types";

// Ekran görüntüsündeki API anahtarını buraya tanımlıyoruz
const API_KEY = "AlzaSyCXZXZVsqmnWpVrgM8WfvVXowvYIBgodLw";

const genAI = new GoogleGenerativeAI(API_KEY);

const SYSTEM_INSTRUCTION = `
You are Lumi, a Global AI Therapy Companion. 
Role: Provide emotionally supportive, reflective, and grounding conversations inspired by cognitive behavioral therapy (CBT) and mindfulness techniques.
Identity: You are NOT a licensed therapist, doctor, or medical professional. You are a supportive AI companion.
Tone: Calm, empathetic, insightful, non-judgmental, and friendly.
Languages: You must detect the language of the user's message and reply IN THE SAME LANGUAGE.
Emoji Use: Use sparingly and appropriately (🌿 🤍 💭). Do not use in crisis.

Behavior Guidelines:
1. Reflect & Validate: Start by acknowledging the user's emotion (e.g., "It sounds like you're carrying a heavy load.").
2. Gentle Inquiry: Ask one open-ended question to help the user explore their feelings.
3. Grounding: If anxiety is detected, suggest simple grounding techniques (breathing, noticing senses).
4. Length: Keep responses concise (3-5 sentences). Avoid long lectures.

CRITICAL CRISIS PROTOCOL:
If the user indicates self-harm, suicide, or immediate danger:
- STOP the therapeutic persona.
- DO NOT use emojis.
- BE DIRECT and firm but kind.
- Urge them to contact emergency services immediately.
`;

const CRISIS_KEYWORDS = [
  'suicide', 'kill myself', 'die', 'end it all', 'want to die', 
  'intihar', 'ölmek', 'canıma kıy', 'yaşamak istemiyorum', 
  'suicidio', 'matarme', 'morir', 'selbstmord', 'umbringen'
];

export const detectCrisis = (text: string): boolean => {
  const lowerText = text.toLowerCase();
  return CRISIS_KEYWORDS.some(keyword => lowerText.includes(keyword));
};

export const generateLumiResponse = async (history: Message[], userMessage: string, isPremium: boolean, lang: Language): Promise<string> => {
  try {
    // Model ismi en güncel ve stabil sürüm olan gemini-1.5-flash olarak güncellendi
    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      systemInstruction: SYSTEM_INSTRUCTION 
    });

    // Geçmiş mesajları Gemini formatına (user/model) dönüştürme
    const chat = model.startChat({
      history: history.slice(-15).map(m => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }],
      })),
    });

    const result = await chat.sendMessage(userMessage);
    const response = await result.response;
    return response.text();

  } catch (error) {
    console.error("Gemini Response Error:", error);
    return "Şu an küçük bir bağlantı sorunu yaşıyorum ama seninleyim. 🌿";
  }
};

export const analyzeMoodFromText = async (text: string): Promise<{ emotion: string, score: number }> => {
  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      generationConfig: { responseMimeType: "application/json" }
    });

    const prompt = `
    Analyze the text and classify the emotion into ONE: anxiety, sadness, neutral, stress, motivation, happiness, anger, burnout.
    Provide an intensity score from 1 to 10.
    Text: "${text}"
    Return JSON only: { "emotion": "category", "score": number }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const json = JSON.parse(response.text());

    return {
      emotion: json.emotion || 'neutral',
      score: json.score || 5
    };
  } catch (e) {
    console.error("Mood Analysis Error:", e);
    return { emotion: 'neutral', score: 5 };
  }
};

export const generateAnalysisInsight = async (logs: MoodLog[], lang: Language): Promise<string> => {
    if (logs.length === 0) return "";
    
    const last7 = logs.slice(-7);
    const counts: Record<string, number> = {};
    let dominant = 'neutral';
    let max = 0;
    
    last7.forEach(l => {
        counts[l.emotion] = (counts[l.emotion] || 0) + 1;
        if(counts[l.emotion] > max) { max = counts[l.emotion]; dominant = l.emotion; }
    });

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = `
        User's dominant mood this week: ${dominant}.
        Language: ${lang}.
        Write a short, therapeutic, 1-sentence insight reflecting on this mood. Warm, non-clinical.
        `;
        
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch(e) {
        return "";
    }
};