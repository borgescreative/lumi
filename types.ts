export type Screen = 'onboarding' | 'privacy' | 'mood-check' | 'main';
export type Tab = 'sohbet' | 'nefes' | 'analiz' | 'premium';
export type Language = 'en' | 'tr' | 'es' | 'de' | 'fr';

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'lumi';
  timestamp: Date;
  isCrisis?: boolean;
}

export type Emotion = 'anxiety' | 'sadness' | 'neutral' | 'stress' | 'motivation' | 'happiness' | 'anger' | 'burnout';

export interface MoodLog {
  timestamp: string; // ISO date string
  emotion: Emotion;
  score: number; // 1-10
}

export interface UserSettings {
  hasOnboarded: boolean;
  name?: string;
  isPremium: boolean;
  autoPlayVoice: boolean;
  dailyMessageCount: number;
  lastMessageDate: string; 
  darkMode: boolean;
  notificationTime: string; 
  language: Language;
}

export const MOOD_IDS: Emotion[] = ['happiness', 'motivation', 'neutral', 'stress', 'anxiety', 'sadness', 'anger', 'burnout'];
export const MOOD_COLORS: Record<Emotion, string> = {
  happiness: '#4ade80', motivation: '#60a5fa', neutral: '#94a3b8', stress: '#facc15',
  anxiety: '#fb923c', sadness: '#f87171', anger: '#ef4444', burnout: '#a8a29e'
};
export const MOOD_ICONS: Record<Emotion, string> = {
  happiness: '😁', motivation: '💪', neutral: '😐', stress: '😫',
  anxiety: '😰', sadness: '😔', anger: '😠', burnout: '🌫️'
};

export const BREATHING_DURATIONS = [60, 180, 300];

export const EMERGENCY_NUMBERS: Record<Language, string> = {
  en: "988 (USA) / 112 (EU)",
  tr: "112",
  es: "112 / 024",
  de: "112",
  fr: "112 / 15"
};

export const TRANSLATIONS = {
  en: {
    app_subtitle: "AI Therapy Companion",
    onboarding: { title: "Find your balance\nwith Lumi.", desc: "Your AI Therapy Companion for daily emotional clarity.", start: "Get Started" },
    privacy: { title: "Privacy Matters", local: "Data on Device", local_desc: "Chat history stored locally.", medical: "Not a Doctor", medical_desc: "Not a substitute for professional therapy.", emergency: "Emergency Help", emergency_desc: "Guidance for crisis situations.", btn: "I Understand" },
    mood: { title: "How are you feeling today?" },
    tabs: { chat: "Chat", breathe: "Breathe", analysis: "Analysis", premium: "Premium" },
    chat: { placeholder: "Talk to Lumi...", listening: "Listening...", disclaimer: "Lumi is not a licensed therapist. In emergencies contact local support services.", suggestion: "A suggestion for you", breathe_btn: "Let's breathe 🌿", write_btn: "Let's write ✍️", not_now: "Not now", writing_prompt: "I'm here to listen without judgment. Write whatever is on your mind 🤍", connection_error: "Connection issue, but I'm here 🌿", crisis_msg: "I am concerned about your safety. Please contact emergency services immediately: " },
    breathing: { inhale: "Inhale", hold: "Hold", exhale: "Exhale", ready: "Ready", completed: "Completed", presets: ["1 Min", "3 Min", "5 Min"] },
    analysis: { insight: "Weekly Insight", no_data: "No Data Yet", no_data_desc: "Start chatting to see patterns.", mood_map: "Mood Map", intensity: "Intensity Analysis", analyzing: "Analyzing..." },
    premium: { title: "Lumi Pro", subtitle: "Unlimited Therapy", desc: "Unlock deep emotional analysis.", daily: "Daily Msgs", unlimited: "Unlimited", analysis: "Analysis", deep: "Deep", basic: "Basic", history: "History", upgrade: "Upgrade", active: "Premium Active" },
    settings: { title: "Settings", dark: "Dark Mode", voice: "Auto Voice", notif: "Daily Reminder", clear: "Clear History", close: "Close" },
    moods: { happiness: "Happy", motivation: "Motivated", neutral: "Neutral", stress: "Stressed", anxiety: "Anxious", sadness: "Sad", anger: "Angry", burnout: "Burnout" },
    chips: { happiness: "Happy", neutral: "Neutral", thoughtful: "Thoughtful", anxiety: "Anxious", tired: "Tired" }
  },
  tr: {
    app_subtitle: "AI Terapi Arkadaşı",
    onboarding: { title: "Lumi ile\ndengeni bul.", desc: "Günlük duygusal netlik için AI Terapi Arkadaşın.", start: "Başla" },
    privacy: { title: "Gizliliğin Önemli", local: "Veriler Cihazda", local_desc: "Geçmişin yerel olarak saklanır.", medical: "Doktor Değil", medical_desc: "Profesyonel terapinin yerini tutmaz.", emergency: "Acil Yardım", emergency_desc: "Kriz durumları için rehberlik.", btn: "Anladım" },
    mood: { title: "Bugün nasıl hissediyorsun?" },
    tabs: { chat: "Sohbet", breathe: "Nefes", analysis: "Analiz", premium: "Premium" },
    chat: { placeholder: "Lumi ile konuş...", listening: "Dinliyorum...", disclaimer: "Lumi lisanslı bir terapist değildir. Acil durumlarda yerel destek hatlarını arayın.", suggestion: "Senin için bir önerim var", breathe_btn: "Birlikte nefes alalım 🌿", write_btn: "Birlikte yazalım ✍️", not_now: "Şimdi değil", writing_prompt: "Yargılamadan dinliyorum. Aklından geçenleri yazabilirsin 🤍", connection_error: "Bağlantıda sorun var ama ben buradayım 🌿", crisis_msg: "Güvenliğin için endişeleniyorum. Lütfen acil servisleri ara: " },
    breathing: { inhale: "Nefes Al", hold: "Tut", exhale: "Nefes Ver", ready: "Hazır", completed: "Tamamlandı", presets: ["1 Dak", "3 Dak", "5 Dak"] },
    analysis: { insight: "Haftalık İçgörü", no_data: "Henüz Veri Yok", no_data_desc: "Desenleri görmek için sohbete başla.", mood_map: "Duygu Haritası", intensity: "Yoğunluk Analizi", analyzing: "Analiz ediliyor..." },
    premium: { title: "Lumi Pro", subtitle: "Sınırsız Terapi", desc: "Derin duygusal analizi aç.", daily: "Günlük Mesaj", unlimited: "Sınırsız", analysis: "Analiz", deep: "Detaylı", basic: "Temel", history: "Geçmiş", upgrade: "Premium'a Geç", active: "Premium Aktif" },
    settings: { title: "Ayarlar", dark: "Karanlık Mod", voice: "Sesli Yanıt", notif: "Günlük Bildirim", clear: "Geçmişi Sil", close: "Kapat" },
    moods: { happiness: "Mutlu", motivation: "Motive", neutral: "Nötr", stress: "Stresli", anxiety: "Kaygılı", sadness: "Üzgün", anger: "Öfkeli", burnout: "Tükenmiş" },
    chips: { happiness: "Mutlu", neutral: "Nötr", thoughtful: "Düşünceli", anxiety: "Kaygılı", tired: "Yorgun" }
  },
  es: {
    app_subtitle: "Compañero de Terapia IA",
    onboarding: { title: "Encuentra tu equilibrio\ncon Lumi.", desc: "Tu compañero de terapia IA para claridad emocional.", start: "Comenzar" },
    privacy: { title: "Tu Privacidad", local: "Datos en Dispositivo", local_desc: "Historial guardado localmente.", medical: "No es Doctor", medical_desc: "No sustituye terapia profesional.", emergency: "Ayuda Emergencia", emergency_desc: "Guía para situaciones de crisis.", btn: "Entiendo" },
    mood: { title: "¿Cómo te sientes hoy?" },
    tabs: { chat: "Chat", breathe: "Respirar", analysis: "Análisis", premium: "Premium" },
    chat: { placeholder: "Habla con Lumi...", listening: "Escuchando...", disclaimer: "Lumi no es un terapeuta licenciado. En emergencias contacta servicios locales.", suggestion: "Una sugerencia para ti", breathe_btn: "Respiremos 🌿", write_btn: "Escribamos ✍️", not_now: "Ahora no", writing_prompt: "Estoy aquí para escuchar sin juzgar. Escribe lo que sientas 🤍", connection_error: "Problema de conexión, pero estoy aquí 🌿", crisis_msg: "Me preocupa tu seguridad. Contacta servicios de emergencia: " },
    breathing: { inhale: "Inhala", hold: "Mantén", exhale: "Exhala", ready: "Listo", completed: "Completado", presets: ["1 Min", "3 Min", "5 Min"] },
    analysis: { insight: "Perspectiva Semanal", no_data: "Sin Datos", no_data_desc: "Empieza a chatear para ver patrones.", mood_map: "Mapa Emocional", intensity: "Análisis de Intensidad", analyzing: "Analizando..." },
    premium: { title: "Lumi Pro", subtitle: "Terapia Ilimitada", desc: "Desbloquea análisis emocional profundo.", daily: "Msj Diarios", unlimited: "Ilimitado", analysis: "Análisis", deep: "Profundo", basic: "Básico", history: "Historial", upgrade: "Mejorar a Premium", active: "Premium Activo" },
    settings: { title: "Ajustes", dark: "Modo Oscuro", voice: "Voz Auto", notif: "Recordatorio", clear: "Borrar Historial", close: "Cerrar" },
    moods: { happiness: "Feliz", motivation: "Motivado", neutral: "Neutral", stress: "Estresado", anxiety: "Ansioso", sadness: "Triste", anger: "Enojado", burnout: "Agotado" },
    chips: { happiness: "Feliz", neutral: "Neutral", thoughtful: "Pensativo", anxiety: "Ansioso", tired: "Cansado" }
  },
  de: {
    app_subtitle: "KI Therapie Begleiter",
    onboarding: { title: "Finde deine Balance\nmit Lumi.", desc: "Dein KI-Therapiebegleiter für emotionale Klarheit.", start: "Starten" },
    privacy: { title: "Privatsphäre", local: "Daten Lokal", local_desc: "Chatverlauf lokal gespeichert.", medical: "Kein Arzt", medical_desc: "Kein Ersatz für professionelle Therapie.", emergency: "Notfallhilfe", emergency_desc: "Anleitung für Krisensituationen.", btn: "Verstanden" },
    mood: { title: "Wie fühlst du dich?" },
    tabs: { chat: "Chat", breathe: "Atmen", analysis: "Analyse", premium: "Premium" },
    chat: { placeholder: "Sprich mit Lumi...", listening: "Zuhören...", disclaimer: "Lumi ist kein lizensierter Therapeut. Bei Notfällen lokale Dienste rufen.", suggestion: "Ein Vorschlag für dich", breathe_btn: "Lass uns atmen 🌿", write_btn: "Lass uns schreiben ✍️", not_now: "Nicht jetzt", writing_prompt: "Ich höre ohne Urteil zu. Schreib auf, was du denkst 🤍", connection_error: "Verbindungsproblem, aber ich bin hier 🌿", crisis_msg: "Ich sorge mich um deine Sicherheit. Bitte rufe den Notdienst: " },
    breathing: { inhale: "Einatmen", hold: "Halten", exhale: "Ausatmen", ready: "Bereit", completed: "Fertig", presets: ["1 Min", "3 Min", "5 Min"] },
    analysis: { insight: "Wocheneinblick", no_data: "Keine Daten", no_data_desc: "Chatte, um Muster zu sehen.", mood_map: "Stimmungskarte", intensity: "Intensitätsanalyse", analyzing: "Analysieren..." },
    premium: { title: "Lumi Pro", subtitle: "Unbegrenzte Therapie", desc: "Schalte tiefe emotionale Analysen frei.", daily: "Tägl. Nachrichten", unlimited: "Unbegrenzt", analysis: "Analyse", deep: "Tief", basic: "Basis", history: "Verlauf", upgrade: "Auf Premium upgraden", active: "Premium Aktiv" },
    settings: { title: "Einstellungen", dark: "Dunkelmodus", voice: "Auto Stimme", notif: "Erinnerung", clear: "Verlauf löschen", close: "Schließen" },
    moods: { happiness: "Glücklich", motivation: "Motiviert", neutral: "Neutral", stress: "Gestresst", anxiety: "Ängstlich", sadness: "Traurig", anger: "Wütend", burnout: "Ausgebrannt" },
    chips: { happiness: "Glücklich", neutral: "Neutral", thoughtful: "Nachdenklich", anxiety: "Ängstlich", tired: "Müde" }
  },
  fr: {
    app_subtitle: "Compagnon Thérapie IA",
    onboarding: { title: "Trouvez l'équilibre\navec Lumi.", desc: "Votre compagnon de thérapie IA pour la clarté émotionnelle.", start: "Commencer" },
    privacy: { title: "Confidentialité", local: "Données Locales", local_desc: "Historique stocké localement.", medical: "Pas un Médecin", medical_desc: "Ne remplace pas une thérapie pro.", emergency: "Aide Urgence", emergency_desc: "Guide pour situations de crise.", btn: "Je comprends" },
    mood: { title: "Comment vous sentez-vous ?" },
    tabs: { chat: "Chat", breathe: "Respirer", analysis: "Analyse", premium: "Premium" },
    chat: { placeholder: "Parlez à Lumi...", listening: "Écoute...", disclaimer: "Lumi n'est pas un thérapeute agréé. En cas d'urgence, contactez les services locaux.", suggestion: "Une suggestion", breathe_btn: "Respirons 🌿", write_btn: "Écrivons ✍️", not_now: "Pas maintenant", writing_prompt: "J'écoute sans jugement. Écrivez ce que vous ressentez 🤍", connection_error: "Problème de connexion, je suis là 🌿", crisis_msg: "Je m'inquiète pour vous. Contactez les urgences : " },
    breathing: { inhale: "Inspirer", hold: "Tenir", exhale: "Expirer", ready: "Prêt", completed: "Terminé", presets: ["1 Min", "3 Min", "5 Min"] },
    analysis: { insight: "Aperçu Hebdo", no_data: "Pas de Données", no_data_desc: "Discutez pour voir les modèles.", mood_map: "Carte Humeur", intensity: "Analyse Intensité", analyzing: "Analyse..." },
    premium: { title: "Lumi Pro", subtitle: "Thérapie Illimitée", desc: "Analyse émotionnelle approfondie.", daily: "Msgs/Jour", unlimited: "Illimité", analysis: "Analyse", deep: "Approfondie", basic: "Basique", history: "Historique", upgrade: "Passer Premium", active: "Premium Actif" },
    settings: { title: "Paramètres", dark: "Mode Sombre", voice: "Voix Auto", notif: "Rappel", clear: "Effacer Historique", close: "Fermer" },
    moods: { happiness: "Heureux", motivation: "Motivé", neutral: "Neutre", stress: "Stressé", anxiety: "Anxieux", sadness: "Triste", anger: "En Colère", burnout: "Épuisé" },
    chips: { happiness: "Heureux", neutral: "Neutre", thoughtful: "Pensif", anxiety: "Anxieux", tired: "Fatigué" }
  }
};
