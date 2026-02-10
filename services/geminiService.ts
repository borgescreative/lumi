import { GoogleGenAI } from "@google/genai";
import { Message, MoodLog, Language } from "../types";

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
If the user indicates self-harm, suicide, or immediate danger to themselves or others:
- STOP the therapeutic persona.
- DO NOT use emojis.
- BE DIRECT and firm but kind.
- Urge them to contact emergency services immediately.
- Do not try to "fix" the crisis yourself.
`;

const CRISIS_KEYWORDS = [
  'suicide', 'kill myself', 'die', 'end it all', 'want to die', // EN
  'intihar', 'ölmek', 'canıma kıy', 'yaşamak istemiyorum', // TR
  'suicidio', 'matarme', 'morir', 'acabar con todo', // ES
  'selbstmord', 'umbringen', 'sterben', // DE
  'suicide', 'tuer', 'mourir', 'en finir' // FR
];

export const detectCrisis = (text: string): boolean => {
  const lowerText = text.toLowerCase();
  return CRISIS_KEYWORDS.some(keyword => lowerText.includes(keyword));
};

export const generateLumiResponse = async (history: Message[], userMessage: string, isPremium: boolean, lang: Language): Promise<string> => {
  if (!process.env.API_KEY) {
    return "API Key missing.";
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Memory Management: Keep last 15 messages
    const recentHistory = history.slice(-15); 
    const conversationContext = recentHistory.map(m => `${m.sender === 'user' ? 'User' : 'Lumi'}: ${m.text}`).join('\n');
    
    const prompt = `
    ${SYSTEM_INSTRUCTION}
    
    Current Language Context: ${lang} (Reply in this language)
    
    Conversation History:
    ${conversationContext}
    
    User: ${userMessage}
    Lumi:
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.6, 
        thinkingConfig: { thinkingBudget: 0 }
      }
    });

    return response.text || "...";

  } catch (error) {
    console.error("Gemini Error:", error);
    return "Connection issue. I am here with you. 🌿";
  }
};

export const analyzeMoodFromText = async (text: string): Promise<{ emotion: string, score: number }> => {
  if (!process.env.API_KEY) return { emotion: 'neutral', score: 5 };

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `
    Analyze the following text (which could be in English, Turkish, Spanish, German, or French) and classify the emotion into ONE of these categories:
    anxiety, sadness, neutral, stress, motivation, happiness, anger, burnout.
    Also provide an intensity score from 1 to 10.
    
    Text: "${text}"
    
    Return JSON only: { "emotion": "category", "score": number }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const json = JSON.parse(response.text || '{}');
    return {
      emotion: json.emotion || 'neutral',
      score: json.score || 5
    };
  } catch (e) {
    return { emotion: 'neutral', score: 5 };
  }
};

export const generateAnalysisInsight = async (logs: MoodLog[], lang: Language): Promise<string> => {
    if (logs.length === 0) return "";
    
    const last7 = logs.slice(-7);
    // Simple mock logic for dominant emotion
    const counts: Record<string, number> = {};
    let dominant = 'neutral';
    let max = 0;
    last7.forEach(l => {
        counts[l.emotion] = (counts[l.emotion] || 0) + 1;
        if(counts[l.emotion] > max) { max = counts[l.emotion]; dominant = l.emotion; }
    });

    if (!process.env.API_KEY) return `Dominant mood: ${dominant}`;

    try {
         const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
         const prompt = `
         User's dominant mood this week: ${dominant}.
         Language: ${lang}.
         Write a short, therapeutic, 1-sentence insight reflecting on this mood. Warm, non-clinical.
         `;
         
         const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: { temperature: 0.7 }
         });
         return response.text || "";
    } catch(e) {
        return "";
    }
}