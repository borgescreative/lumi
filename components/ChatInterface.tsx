import React, { useState, useEffect, useRef } from 'react';
import { Message, UserSettings, TRANSLATIONS, EMERGENCY_NUMBERS } from '../types';
import { detectCrisis, generateLumiResponse, analyzeMoodFromText } from '../services/geminiService';
import BreathingModule from './BreathingModule';

interface ChatInterfaceProps {
  onMoodDetected: (emotion: string, score: number) => void;
  settings: UserSettings;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => void;
  onOpenPremium: () => void;
  t: typeof TRANSLATIONS.en;
}

interface Suggestion {
    type: 'breathing' | 'writing';
    label: string;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ onMoodDetected, settings, onUpdateSettings, onOpenPremium, t }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const [messagesSinceSuggestion, setMessagesSinceSuggestion] = useState(3);
  const [showBreathingOverlay, setShowBreathingOverlay] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  
  const hasInteracted = messages.length > 0;
  const chipKeys = ['happiness', 'neutral', 'thoughtful', 'anxiety', 'tired'];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, hasInteracted, suggestion]);

  useEffect(() => {
      const saved = localStorage.getItem('lumi_chat_history');
      if (saved) {
          try {
              const parsed = JSON.parse(saved);
              setMessages(parsed);
          } catch(e) { console.error("Failed to load chat history"); }
      }
  }, []);

  useEffect(() => {
      if (messages.length > 0) {
        localStorage.setItem('lumi_chat_history', JSON.stringify(messages));
      }
  }, [messages]);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window) {
      // @ts-ignore
      const recognition = new window.webkitSpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      // Map basic langs to codes
      const langMap: Record<string, string> = { en: 'en-US', tr: 'tr-TR', es: 'es-ES', de: 'de-DE', fr: 'fr-FR' };
      recognition.lang = langMap[settings.language] || 'en-US';
      recognition.onstart = () => setIsRecording(true);
      recognition.onend = () => setIsRecording(false);
      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript;
        }
        if (finalTranscript) setInput(prev => prev + (prev ? ' ' : '') + finalTranscript);
      };
      recognitionRef.current = recognition;
    }
  }, [settings.language]);

  const speak = (text: string, id: string) => {
    if (!window.speechSynthesis) return;
    if (speakingMessageId === id) {
        window.speechSynthesis.cancel();
        setSpeakingMessageId(null);
        return;
    }
    window.speechSynthesis.cancel();
    setSpeakingMessageId(id);
    const utterance = new SpeechSynthesisUtterance(text);
    const langMap: Record<string, string> = { en: 'en-US', tr: 'tr-TR', es: 'es-ES', de: 'de-DE', fr: 'fr-FR' };
    utterance.lang = langMap[settings.language] || 'en-US';
    utterance.rate = 0.95;
    utterance.onend = () => setSpeakingMessageId(null);
    window.speechSynthesis.speak(utterance);
  };

  const toggleRecording = () => {
    if (!recognitionRef.current) return alert("Speech recognition not supported.");
    if (isRecording) recognitionRef.current.stop();
    else recognitionRef.current.start();
  };

  const triggerContextualSuggestion = (emotion: string, score: number, userText: string) => {
      if (detectCrisis(userText)) {
          setSuggestion(null);
          return;
      }

      if (score > 6.5 && messagesSinceSuggestion >= 3) {
          let newSuggestion: Suggestion | null = null;

          if (['anxiety', 'stress', 'anger', 'burnout'].includes(emotion)) {
              newSuggestion = { type: 'breathing', label: t.chat.breathe_btn };
          } else if (emotion === 'sadness') {
              newSuggestion = { type: 'writing', label: t.chat.write_btn };
          }

          if (newSuggestion) {
              setSuggestion(newSuggestion);
              setMessagesSinceSuggestion(0);
              setTimeout(() => {
                  setSuggestion(prev => prev === newSuggestion ? null : prev);
              }, 30000);
          }
      } else {
          setMessagesSinceSuggestion(prev => prev + 1);
      }
  };

  const handleSuggestionAction = (action: 'primary' | 'secondary') => {
      if (!suggestion) return;

      if (action === 'secondary') {
          setSuggestion(null);
          return;
      }

      if (suggestion.type === 'breathing') {
          setShowBreathingOverlay(true);
      } else if (suggestion.type === 'writing') {
          setMessages(prev => [...prev, {
              id: Date.now().toString(),
              text: t.chat.writing_prompt,
              sender: 'lumi',
              timestamp: new Date()
          }]);
      }
      setSuggestion(null);
  };

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim()) return;

    if (!settings.isPremium && settings.dailyMessageCount >= 10) {
        onOpenPremium();
        return;
    }

    const userMsg: Message = {
      id: Date.now().toString(),
      text: textToSend,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);
    onUpdateSettings({ dailyMessageCount: settings.dailyMessageCount + 1 });

    if (detectCrisis(userMsg.text)) {
      setSuggestion(null);
      setTimeout(() => {
        const emergencyNum = EMERGENCY_NUMBERS[settings.language] || "112";
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          text: t.chat.crisis_msg + emergencyNum,
          sender: 'lumi',
          timestamp: new Date(),
          isCrisis: true
        }]);
        setIsTyping(false);
      }, 1000);
      return;
    }

    try {
        analyzeMoodFromText(userMsg.text).then(result => {
            onMoodDetected(result.emotion, result.score);
            triggerContextualSuggestion(result.emotion, result.score, userMsg.text);
        });

        const responseText = await generateLumiResponse(messages, userMsg.text, settings.isPremium, settings.language);
        
        const aiMsg: Message = {
          id: (Date.now() + 1).toString(),
          text: responseText,
          sender: 'lumi',
          timestamp: new Date()
        };
        
        setIsTyping(false);
        setMessages(prev => [...prev, aiMsg]);
        if (settings.autoPlayVoice) speak(responseText, aiMsg.id);
    } catch (error) {
        setIsTyping(false);
        setMessages(prev => [...prev, {
            id: Date.now().toString(),
            text: t.chat.connection_error,
            sender: 'lumi',
            timestamp: new Date()
        }]);
    }
  };

  const handleChipClick = (key: string) => {
      // @ts-ignore
      const label = t.chips[key] || key;
      handleSend(`${label}`);
  };

  return (
    <div className="flex flex-col h-full relative bg-gradient-to-b from-[#1C1F6E] to-[#3E43B5]">
      
      {showBreathingOverlay && (
          <div className="absolute inset-0 z-50 bg-[#0F1130]/95 backdrop-blur-xl flex flex-col animate-fade-in">
              <div className="flex justify-end p-6">
                  <button 
                    onClick={() => setShowBreathingOverlay(false)}
                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
                  >
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                  </button>
              </div>
              <div className="flex-1">
                  <BreathingModule t={t} />
              </div>
          </div>
      )}

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-lumi-violet/20 rounded-full blur-[100px] animate-pulse"></div>
      </div>

      {!hasInteracted && (
          <div className="flex-1 flex flex-col items-center justify-center p-8 z-10 animate-fade-in text-center">
              <div className="mb-12">
                  <h1 className="text-4xl font-bold tracking-tight mb-2 text-white/95 drop-shadow-lg">Lumi</h1>
                  <p className="text-lumi-soft text-sm uppercase tracking-widest font-medium opacity-80">{t.app_subtitle}</p>
              </div>

              <h2 className="text-2xl font-medium text-slate-100 mb-8 leading-snug">
                  {t.mood.title}
              </h2>

              <div className="flex flex-wrap justify-center gap-3 max-w-xs">
                  {chipKeys.map(key => (
                      <button
                        key={key}
                        onClick={() => handleChipClick(key)}
                        className="px-5 py-3 rounded-full bg-white/5 border border-white/10 text-slate-200 text-sm font-medium backdrop-blur-md hover:bg-white/15 transition-all active:scale-95"
                      >
                          {/* @ts-ignore */}
                          {t.chips[key]}
                      </button>
                  ))}
              </div>
          </div>
      )}

      {hasInteracted && (
          <div className="flex-1 overflow-y-auto p-4 pt-20 pb-48 no-scrollbar space-y-8 z-10">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
              >
                <div
                  className={`max-w-[85%] p-5 text-[15px] leading-relaxed relative shadow-lg ${
                    msg.sender === 'user'
                      ? 'bg-gradient-to-r from-[#6C63FF] to-[#8075FF] text-white rounded-[24px] rounded-tr-none'
                      : msg.isCrisis 
                        ? 'bg-red-900/40 border border-red-500/50 text-red-50 rounded-[24px] rounded-tl-none'
                        : 'bg-lumi-violet/20 text-slate-100 rounded-[24px] rounded-tl-none backdrop-blur-md border border-white/5'
                  }`}
                >
                  {msg.text}
                  {msg.sender === 'lumi' && !msg.isCrisis && (
                      <button 
                        onClick={() => speak(msg.text, msg.id)}
                        className={`absolute -bottom-8 left-2 p-2 transition-opacity opacity-60 hover:opacity-100 ${speakingMessageId === msg.id ? 'text-lumi-violet' : 'text-slate-400'}`}
                      >
                          {speakingMessageId === msg.id ? (
                               <div className="flex gap-1 items-end h-3">
                                   <span className="w-0.5 h-full bg-current animate-pulse"></span>
                                   <span className="w-0.5 h-2/3 bg-current animate-pulse delay-75"></span>
                                   <span className="w-0.5 h-full bg-current animate-pulse delay-150"></span>
                               </div>
                          ) : (
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
                          )}
                      </button>
                  )}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start animate-fade-in pl-2">
                 <div className="flex space-x-1.5 items-center h-8 bg-lumi-violet/10 px-4 rounded-full backdrop-blur-sm">
                   <div className="w-1.5 h-1.5 bg-lumi-soft rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                   <div className="w-1.5 h-1.5 bg-lumi-soft rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                   <div className="w-1.5 h-1.5 bg-lumi-soft rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                 </div>
              </div>
            )}
            <div ref={messagesEndRef} />
            
            <div className="text-center pt-4 opacity-60 text-[10px] tracking-wide text-slate-400">
               {t.chat.disclaimer}
            </div>
          </div>
      )}

      <div className="absolute bottom-24 left-0 right-0 px-4 z-20 flex flex-col gap-2">
        {suggestion && (
            <div className="animate-fade-in mb-1">
                <div className="glass-panel p-4 rounded-3xl bg-lumi-violet/30 backdrop-blur-xl border border-white/20 shadow-2xl flex flex-col gap-3">
                    <div className="flex items-center gap-2 text-sm font-medium text-white/90">
                        <span className="text-lg">✨</span>
                        <span>{t.chat.suggestion}</span>
                    </div>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => handleSuggestionAction('primary')}
                            className="flex-1 py-3 px-4 rounded-full bg-white text-lumi-deep font-bold text-sm shadow-[0_0_15px_rgba(255,255,255,0.3)] hover:scale-[1.02] transition-transform"
                        >
                            {suggestion.label}
                        </button>
                        <button 
                            onClick={() => handleSuggestionAction('secondary')}
                            className="px-6 py-3 rounded-full border border-white/20 text-white text-sm font-medium hover:bg-white/10"
                        >
                            {t.chat.not_now}
                        </button>
                    </div>
                </div>
            </div>
        )}

        <div 
            className={`glass-panel p-1.5 rounded-[28px] flex items-center shadow-2xl relative bg-[#0F1130]/60 backdrop-blur-xl border border-white/10 transition-all duration-300 ${isRecording ? 'scale-[1.02] border-lumi-violet/50' : ''}`}
        >
          <div className="pl-3 pr-2 text-lumi-soft opacity-80">
             <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
          </div>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder={isRecording ? t.chat.listening : (hasInteracted ? t.chat.placeholder : t.chat.placeholder)}
            className="flex-1 bg-transparent border-none outline-none text-white placeholder-slate-400/70 px-2 py-3.5 pr-10 text-[15px]"
          />
          
          {isRecording && (
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex gap-1 pointer-events-none">
                  <div className="w-1 h-4 bg-lumi-soft animate-[pulse_0.5s_ease-in-out_infinite]"></div>
                  <div className="w-1 h-6 bg-lumi-soft animate-[pulse_0.5s_ease-in-out_infinite_0.1s]"></div>
                  <div className="w-1 h-3 bg-lumi-soft animate-[pulse_0.5s_ease-in-out_infinite_0.2s]"></div>
              </div>
          )}
          
          <button 
            onClick={toggleRecording}
            className={`p-3 mr-1 rounded-full transition-all ${isRecording ? 'text-red-400 bg-red-400/10' : 'text-slate-400 hover:text-white'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
          </button>

          {input.trim() && (
              <button
                onClick={() => handleSend()}
                className="bg-lumi-violet w-10 h-10 rounded-full flex items-center justify-center text-white shadow-lg active:scale-95 transition-all animate-fade-in"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
              </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;