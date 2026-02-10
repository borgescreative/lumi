import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip, Cell } from 'recharts';
import { MoodLog, TRANSLATIONS, UserSettings, MOOD_COLORS } from '../types';
import { generateAnalysisInsight } from '../services/geminiService';

interface AnalysisScreenProps {
  logs: MoodLog[];
  t: typeof TRANSLATIONS.en;
  settings: UserSettings;
}

const AnalysisScreen: React.FC<AnalysisScreenProps> = ({ logs, t, settings }) => {
  const [insight, setInsight] = useState<string>(t.analysis.analyzing);

  useEffect(() => {
    if (logs.length > 0) {
        generateAnalysisInsight(logs, settings.language).then(setInsight);
    } else {
        setInsight(t.analysis.no_data_desc);
    }
  }, [logs, settings.language, t]);

  if (!logs || logs.length === 0) {
      return (
          <div className="h-full flex flex-col items-center justify-center p-8 pb-32 text-center opacity-70">
              <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
              </div>
              <h2 className="text-xl font-bold mb-2">{t.analysis.no_data}</h2>
              <p className="text-sm text-slate-400">{t.analysis.no_data_desc}</p>
          </div>
      )
  }

  const data = logs.slice(-7).map((l, i) => ({
      name: new Date(l.timestamp).toLocaleDateString(settings.language === 'en' ? 'en-US' : `${settings.language}-${settings.language.toUpperCase()}`, { weekday: 'short' }),
      score: l.score,
      emotion: l.emotion
  }));

  const heatmapDays = Array.from({ length: 14 }, (_, i) => {
     const d = new Date();
     d.setDate(d.getDate() - (13 - i));
     const log = logs.find(l => new Date(l.timestamp).getDate() === d.getDate());
     return {
         day: d.getDate(),
         emotion: log ? log.emotion : null
     };
  });

  return (
    <div className="p-6 pb-24 h-full overflow-y-auto no-scrollbar">
      
      <div className="glass-panel p-6 rounded-3xl mb-6 bg-gradient-to-r from-lumi-deep to-[#2A2D7A]">
        <div className="flex items-start gap-4">
             <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-xl shrink-0">
                ✨
             </div>
             <div>
                 <h3 className="text-sm font-bold text-lumi-soft mb-1 uppercase tracking-wider">{t.analysis.insight}</h3>
                 <p className="text-sm leading-relaxed text-slate-100 font-medium">
                    "{insight}"
                 </p>
             </div>
        </div>
      </div>

      <h2 className="text-xl font-semibold mb-4">{t.analysis.mood_map}</h2>
      
      <div className="glass-panel p-4 rounded-2xl mb-6">
          <div className="flex justify-between mb-2 text-xs text-slate-400">
              <span>-14d</span>
              <span>Today</span>
          </div>
          <div className="grid grid-cols-7 gap-2">
              {heatmapDays.map((d, i) => (
                  <div key={i} className="flex flex-col items-center gap-1">
                      <div 
                        className="w-full aspect-square rounded-lg flex items-center justify-center transition-all hover:scale-110"
                        style={{ backgroundColor: d.emotion ? MOOD_COLORS[d.emotion] : 'rgba(255,255,255,0.05)' }}
                      >
                      </div>
                      <span className="text-[10px] text-slate-500">{d.day}</span>
                  </div>
              ))}
          </div>
      </div>

      <div className="glass-panel p-6 rounded-3xl mb-6">
        <h3 className="text-lg font-medium mb-4">{t.analysis.intensity}</h3>
        <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                    <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#94a3b8', fontSize: 12 }} 
                        dy={10}
                    />
                    <Tooltip 
                        cursor={{fill: 'rgba(255,255,255,0.05)'}}
                        contentStyle={{ backgroundColor: '#1B1F6B', border: 'none', borderRadius: '12px' }}
                    />
                    <Bar dataKey="score" radius={[4, 4, 4, 4]}>
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={MOOD_COLORS[entry.emotion]} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};

export default AnalysisScreen;