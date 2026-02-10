import React, { useState, useEffect, useRef } from 'react';
import { TRANSLATIONS, BREATHING_DURATIONS } from '../types';

interface BreathingModuleProps {
    t: typeof TRANSLATIONS.en;
}

type TimerState = 'IDLE' | 'RUNNING' | 'PAUSED' | 'COMPLETED';
type CyclePhase = 'INHALE' | 'HOLD' | 'EXHALE';

const BreathingModule: React.FC<BreathingModuleProps> = ({ t }) => {
  const [timerState, setTimerState] = useState<TimerState>('IDLE');
  const [cyclePhase, setCyclePhase] = useState<CyclePhase>('INHALE');
  const [timeLeft, setTimeLeft] = useState(60);
  const [selectedDuration, setSelectedDuration] = useState(60);

  const timerRef = useRef<any>(null);
  const cycleRef = useRef<any>(null);
  const timeoutsRef = useRef<any[]>([]);

  const clearAllTimers = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (cycleRef.current) clearInterval(cycleRef.current);
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
  };

  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  useEffect(() => {
    if (timerState === 'RUNNING') {

      // Countdown
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setTimeout(() => handleComplete(), 0); // Stabil completion
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      // Breathing Cycle (4-4-6)
      const runCycle = () => {
        setCyclePhase('INHALE');

        const holdTimeout = setTimeout(() => {
          setCyclePhase('HOLD');
        }, 4000);

        const exhaleTimeout = setTimeout(() => {
          setCyclePhase('EXHALE');
        }, 8000);

        timeoutsRef.current.push(holdTimeout, exhaleTimeout);
      };

      runCycle();
      cycleRef.current = setInterval(runCycle, 14000);

    } else {
      clearAllTimers();
    }

    return () => clearAllTimers();
  }, [timerState]);

  const handleComplete = () => {
    setTimerState('COMPLETED');
    setCyclePhase('INHALE');
    clearAllTimers();
    if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
  };

  const toggleTimer = () => {
    if (timerState === 'IDLE' || timerState === 'PAUSED') {
      setTimerState('RUNNING');
    } else if (timerState === 'RUNNING') {
      setTimerState('PAUSED');
    } else if (timerState === 'COMPLETED') {
      setTimeLeft(selectedDuration);
      setTimerState('RUNNING');
    }
  };

  const stopTimer = () => {
    setTimerState('IDLE');
    setTimeLeft(selectedDuration);
    setCyclePhase('INHALE');
    clearAllTimers();
  };

  const handleDurationSelect = (d: number) => {
    if (timerState === 'RUNNING') return;
    setSelectedDuration(d);
    setTimeLeft(d);
    setTimerState('IDLE');
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const getCircleScale = () => {
    if (timerState !== 'RUNNING') return 'scale-100 duration-500';
    if (cyclePhase === 'INHALE') return 'scale-125 duration-[4000ms] ease-in-out';
    if (cyclePhase === 'HOLD') return 'scale-125 duration-0';
    if (cyclePhase === 'EXHALE') return 'scale-100 duration-[6000ms] ease-out';
    return 'scale-100';
  };

  const getGlowOpacity = () => {
    if (timerState !== 'RUNNING') return 'opacity-30';
    if (cyclePhase === 'INHALE') return 'opacity-80 duration-[4000ms] ease-in-out';
    if (cyclePhase === 'HOLD') return 'opacity-60 duration-500';
    return 'opacity-30 duration-[6000ms] ease-out';
  };

  const getPhaseText = () => {
    if (timerState === 'IDLE') return t.breathing.ready;
    switch (cyclePhase) {
      case 'INHALE': return t.breathing.inhale;
      case 'HOLD': return t.breathing.hold;
      case 'EXHALE': return t.breathing.exhale;
      default: return '';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full pb-24 relative overflow-hidden">

      {/* FIX 1: Click bloklamasını engelle */}
      <div className={`absolute inset-0 bg-gradient-radial from-lumi-royal/30 to-transparent transition-opacity duration-1000 ${timerState === 'RUNNING' ? 'opacity-100' : 'opacity-20'} pointer-events-none`} />

      <div className="relative mb-12">

        {/* FIX 2: Glow layer click bloklamasın */}
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-lumi-violet/30 rounded-full blur-[60px] transition-all ease-in-out ${getGlowOpacity()} ${timerState === 'RUNNING' ? 'scale-150' : 'scale-100'} pointer-events-none`}
        />

        <div
          className={`w-48 h-48 rounded-full glass-panel border-2 border-white/20 flex items-center justify-center shadow-[0_0_40px_rgba(108,99,255,0.4)] transition-all ease-in-out transform ${getCircleScale()} ${timerState === 'RUNNING' ? 'bg-white/10' : 'bg-transparent'}`}
        >
          {timerState === 'COMPLETED' ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center animate-fade-in z-10">
              <span className="text-4xl mb-2">🌿</span>
              <span className="text-lg font-medium text-center px-4">{t.breathing.completed}</span>
            </div>
          ) : (
            <span className="text-2xl font-medium tracking-widest uppercase text-white/90">
              {getPhaseText()}
            </span>
          )}
        </div>
      </div>

      <div className="text-4xl font-light mb-8 font-mono tracking-wider">
        {formatTime(timeLeft)}
      </div>

      <div className="flex gap-4 mb-8">
        {BREATHING_DURATIONS.map((dur, idx) => (
          <button
            key={dur}
            onClick={() => handleDurationSelect(dur)}
            disabled={timerState === 'RUNNING'}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${selectedDuration === dur ? 'bg-white text-lumi-deep scale-105 shadow-lg' : 'bg-white/5 text-slate-300 hover:bg-white/10'}`}
          >
            {t.breathing.presets[idx]}
          </button>
        ))}
      </div>

      <div className="flex gap-6 items-center">

        {(timerState !== 'IDLE' && timerState !== 'COMPLETED') && (
          <button
            onClick={stopTimer}
            className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-all active:scale-95 border border-white/10"
          >
            <div className="w-4 h-4 bg-white rounded-sm"></div>
          </button>
        )}

        <button
          onClick={toggleTimer}
          className={`w-20 h-20 rounded-full flex items-center justify-center shadow-xl transition-all active:scale-95 ${timerState === 'RUNNING' ? 'bg-white text-lumi-deep' : 'bg-lumi-violet text-white hover:bg-lumi-soft border border-white/20'}`}
        >
          {timerState === 'RUNNING' ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="10" y1="4" x2="10" y2="20"></line><line x1="14" y1="4" x2="14" y2="20"></line></svg>
          ) : timerState === 'COMPLETED' ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.3"/></svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
          )}
        </button>
      </div>
    </div>
  );
};

export default BreathingModule;
