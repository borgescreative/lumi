import React, { useState, useEffect } from 'react';
import BottomNav from './components/BottomNav';
import ChatInterface from './components/ChatInterface';
import BreathingModule from './components/BreathingModule';
import AnalysisScreen from './components/AnalysisScreen';
import { Screen, Tab, MoodLog, Emotion, UserSettings, Language, TRANSLATIONS, MOOD_ICONS, MOOD_IDS } from './types';

function App() {
  const [screen, setScreen] = useState<Screen>('onboarding');
  const [activeTab, setActiveTab] = useState<Tab>('sohbet');
  const [moodLogs, setMoodLogs] = useState<MoodLog[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPremiumModalOpen, setIsPremiumModalOpen] = useState(false);
  
  // State initialization with language detection
  const [settings, setSettings] = useState<UserSettings>(() => {
      const saved = localStorage.getItem('lumi_settings');
      let initialSettings: UserSettings;
      
      if (saved) {
          initialSettings = JSON.parse(saved);
          if (initialSettings.lastMessageDate !== new Date().toDateString()) {
              initialSettings.dailyMessageCount = 0;
              initialSettings.lastMessageDate = new Date().toDateString();
          }
      } else {
          // Detect Browser Language
          const browserLang = navigator.language.split('-')[0];
          const supportedLang: Language = (['en', 'tr', 'es', 'de', 'fr'].includes(browserLang)) ? browserLang as Language : 'en';
          
          initialSettings = {
              hasOnboarded: false,
              isPremium: false,
              autoPlayVoice: false,
              dailyMessageCount: 0,
              lastMessageDate: new Date().toDateString(),
              darkMode: true,
              notificationTime: "09:00",
              language: supportedLang
          };
      }
      return initialSettings;
  });

  const t = TRANSLATIONS[settings.language];

  const updateSettings = (newSettings: Partial<UserSettings>) => {
      setSettings(prev => {
          const updated = { ...prev, ...newSettings };
          localStorage.setItem('lumi_settings', JSON.stringify(updated));
          return updated;
      });
  };

  const clearHistory = () => {
      if(window.confirm("Are you sure?")) {
          localStorage.removeItem('lumi_chat_history');
          window.location.reload(); 
      }
  };

  const handleMoodSelect = (moodId: Emotion) => {
    const newLog: MoodLog = {
      timestamp: new Date().toISOString(),
      emotion: moodId,
      score: 7 
    };
    const updatedLogs = [...moodLogs, newLog];
    setMoodLogs(updatedLogs);
    localStorage.setItem('lumi_logs', JSON.stringify(updatedLogs));
    
    updateSettings({ hasOnboarded: true });
    setScreen('main');
  };
  
  const handleDetectedMood = (emotion: string, score: number) => {
      const newLog: MoodLog = {
          timestamp: new Date().toISOString(),
          emotion: emotion as Emotion,
          score
      };
      const updatedLogs = [...moodLogs, newLog];
      setMoodLogs(updatedLogs);
      localStorage.setItem('lumi_logs', JSON.stringify(updatedLogs));
  };

  const handlePremiumPurchase = () => {
      setIsPremiumModalOpen(true); 
      setTimeout(() => {
          updateSettings({ isPremium: true });
          setIsPremiumModalOpen(false);
          alert("Welcome to Lumi Pro! 🌟");
      }, 2000);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'sohbet':
        return (
            <ChatInterface 
                onMoodDetected={handleDetectedMood} 
                settings={settings}
                onUpdateSettings={updateSettings}
                onOpenPremium={() => setActiveTab('premium')}
                t={t}
            />
        );
      case 'nefes':
        return <BreathingModule t={t} />;
      case 'analiz':
        return <AnalysisScreen logs={moodLogs} t={t} settings={settings} />;
      case 'premium':
        return (
          <div className="p-8 flex flex-col items-center justify-center h-full text-center pb-24 overflow-y-auto no-scrollbar">
             <div className="w-full max-w-sm glass-panel bg-gradient-to-br from-lumi-deep to-lumi-royal p-8 rounded-3xl border border-lumi-violet/30 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-lumi-violet/20 blur-3xl rounded-full"></div>
                
                <div className="mb-4 text-lumi-soft text-sm font-bold tracking-widest uppercase">{t.premium.title}</div>
                <h2 className="text-3xl font-bold mb-2">{t.premium.subtitle}</h2>
                <p className="text-slate-400 text-xs mb-6">{t.premium.desc}</p>
                
                <div className="bg-black/20 rounded-2xl p-4 mb-6 text-left space-y-3">
                    <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                        <span className="text-slate-300">{t.premium.daily}</span>
                        <div className="flex gap-4">
                            <span className="opacity-50 line-through">10</span>
                            <span className="font-bold text-green-400">{t.premium.unlimited}</span>
                        </div>
                    </div>
                     <div className="flex justify-between items-center text-sm border-b border-white/5 pb-2">
                        <span className="text-slate-300">{t.premium.analysis}</span>
                        <div className="flex gap-4">
                            <span className="opacity-50">{t.premium.basic}</span>
                            <span className="font-bold text-lumi-violet">{t.premium.deep}</span>
                        </div>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-300">{t.premium.history}</span>
                        <div className="flex gap-4">
                            <span className="opacity-50">7 Days</span>
                            <span className="font-bold text-lumi-violet">{t.premium.unlimited}</span>
                        </div>
                    </div>
                </div>

                <button 
                    onClick={handlePremiumPurchase}
                    disabled={settings.isPremium}
                    className="w-full py-4 rounded-xl bg-white text-lumi-deep font-bold hover:scale-105 transition-transform shadow-[0_0_20px_rgba(255,255,255,0.2)] disabled:opacity-50 disabled:scale-100"
                >
                    {settings.isPremium ? t.premium.active : t.premium.upgrade}
                </button>
             </div>
          </div>
        );
      default:
        return null;
    }
  };

  if (screen === 'onboarding') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-lumi-deep via-lumi-royal to-lumi-deep flex flex-col items-center justify-center p-8 text-center">
        <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-lumi-violet to-lumi-soft mb-8 blur-lg animate-pulse" />
        <h1 className="text-4xl font-bold mb-4 font-['Plus_Jakarta_Sans'] whitespace-pre-line">{t.onboarding.title}</h1>
        <p className="text-slate-300 mb-12">{t.onboarding.desc}</p>
        <button 
          onClick={() => setScreen('privacy')}
          className="w-full max-w-xs py-4 rounded-2xl bg-white text-lumi-deep font-semibold shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:scale-105 transition-transform"
        >
          {t.onboarding.start}
        </button>
      </div>
    );
  }

  if (screen === 'privacy') {
     return (
        <div className="min-h-screen bg-lumi-dark p-8 flex flex-col justify-center">
           <h2 className="text-2xl font-bold mb-6">{t.privacy.title}</h2>
           <div className="space-y-6">
               <div className="glass-panel p-6 rounded-2xl flex gap-4">
                   <div className="text-2xl">🔒</div>
                   <div>
                       <h3 className="font-bold mb-1">{t.privacy.local}</h3>
                       <p className="text-xs text-slate-400">{t.privacy.local_desc}</p>
                   </div>
               </div>
               <div className="glass-panel p-6 rounded-2xl flex gap-4">
                   <div className="text-2xl">🩺</div>
                   <div>
                       <h3 className="font-bold mb-1">{t.privacy.medical}</h3>
                       <p className="text-xs text-slate-400">{t.privacy.medical_desc}</p>
                   </div>
               </div>
               <div className="glass-panel p-6 rounded-2xl flex gap-4">
                   <div className="text-2xl">🆘</div>
                   <div>
                       <h3 className="font-bold mb-1">{t.privacy.emergency}</h3>
                       <p className="text-xs text-slate-400">{t.privacy.emergency_desc}</p>
                   </div>
               </div>
           </div>
           <button 
             onClick={() => setScreen('mood-check')}
             className="mt-12 w-full py-4 rounded-2xl bg-lumi-violet text-white font-semibold"
           >
             {t.privacy.btn}
           </button>
        </div>
     )
  }

  if (screen === 'mood-check') {
      return (
          <div className="min-h-screen bg-lumi-dark p-8 flex flex-col justify-center text-center">
              <h2 className="text-3xl font-bold mb-8">{t.mood.title}</h2>
              <div className="grid grid-cols-2 gap-4">
                  {MOOD_IDS.map(id => (
                      <button
                        key={id}
                        onClick={() => handleMoodSelect(id)}
                        className="glass-panel p-6 rounded-2xl flex flex-col items-center gap-2 hover:bg-white/10 transition-colors"
                      >
                          <span className="text-4xl">{MOOD_ICONS[id]}</span>
                          <span className="font-medium">{t.moods[id]}</span>
                      </button>
                  ))}
              </div>
          </div>
      )
  }

  return (
    <div className={`h-[100dvh] w-full bg-gradient-to-b from-[#1B1F6B] via-[#3C3FA0] to-[#0F1130] text-white overflow-hidden flex flex-col font-['Plus_Jakarta_Sans'] relative ${isPremiumModalOpen ? 'blur-sm' : ''}`}>
      
      {isPremiumModalOpen && (
          <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/50">
              <div className="glass-panel p-8 rounded-3xl flex flex-col items-center">
                  <div className="w-8 h-8 border-4 border-lumi-soft border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p>Processing...</p>
              </div>
          </div>
      )}

      {isSettingsOpen && (
          <div className="absolute inset-0 z-[90] bg-black/80 backdrop-blur-md p-6 flex flex-col justify-end pb-24 animate-fade-in" onClick={() => setIsSettingsOpen(false)}>
              <div className="glass-panel p-6 rounded-3xl space-y-6" onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-between items-center border-b border-white/10 pb-4">
                      <h2 className="text-xl font-bold">{t.settings.title}</h2>
                      <button onClick={() => setIsSettingsOpen(false)} className="text-slate-400">{t.settings.close}</button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                      <span>{t.settings.dark}</span>
                      <button className="w-12 h-7 rounded-full bg-green-500 relative">
                          <div className="absolute top-1 w-5 h-5 bg-white rounded-full left-6" />
                      </button>
                  </div>
                   <div className="flex items-center justify-between">
                      <span>{t.settings.voice}</span>
                      <button 
                         onClick={() => updateSettings({ autoPlayVoice: !settings.autoPlayVoice })}
                         className={`w-12 h-7 rounded-full transition-colors relative ${settings.autoPlayVoice ? 'bg-green-500' : 'bg-slate-700'}`}
                      >
                          <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-transform ${settings.autoPlayVoice ? 'left-6' : 'left-1'}`} />
                      </button>
                  </div>
                  <div className="flex items-center justify-between">
                      <span>{t.settings.notif}</span>
                      <input 
                        type="time" 
                        value={settings.notificationTime}
                        onChange={(e) => updateSettings({ notificationTime: e.target.value })}
                        className="bg-white/10 rounded-lg px-3 py-1 text-white outline-none"
                      />
                  </div>
                  <button 
                    onClick={clearHistory}
                    className="w-full py-3 rounded-xl bg-red-500/20 text-red-300 font-medium hover:bg-red-500/30 transition-colors"
                  >
                      {t.settings.clear}
                  </button>
                  <div className="text-center text-xs text-slate-500 pt-2">v2.0.0 Global</div>
              </div>
          </div>
      )}

      <div 
        className={`px-6 flex justify-between items-center z-20 transition-all duration-300 
        ${activeTab === 'sohbet' 
            ? 'absolute top-0 left-0 right-0 pt-8 pb-4 bg-transparent' 
            : 'pt-8 pb-4 glass-panel-heavy rounded-b-3xl relative'}`}
      >
        <div className={`${activeTab === 'sohbet' ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
           <h1 className="text-xl font-bold tracking-tight">Lumi</h1>
           <p className="text-[10px] text-lumi-soft uppercase tracking-wider font-semibold">{t.app_subtitle}</p>
        </div>
        
        <div className={`flex items-center gap-3 ${activeTab === 'sohbet' ? 'opacity-80' : ''}`}>
             {!settings.isPremium && (
                 <div className="text-[10px] bg-white/10 px-2 py-1 rounded-lg backdrop-blur-md">
                    {10 - settings.dailyMessageCount}
                 </div>
             )}
             <button onClick={() => setIsSettingsOpen(true)} className="p-2 rounded-full hover:bg-white/10 transition-colors backdrop-blur-md">
                 <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
             </button>
        </div>
      </div>

      <main className="flex-1 relative overflow-hidden">
        {renderContent()}
      </main>

      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} t={t} />
    </div>
  );
}

export default App;