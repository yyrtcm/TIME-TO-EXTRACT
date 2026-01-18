import React from 'react';
import { EvacuationState } from '../types';
import { AlertTriangle, Lock, ShieldCheck, Siren, Play, Pause, RotateCcw } from 'lucide-react';

interface CountdownDisplayProps {
  timeLeft: number;
  state: EvacuationState;
  onReset: () => void;
  isRunning: boolean;
  toggleTimer: () => void;
}

export const CountdownDisplay: React.FC<CountdownDisplayProps> = ({ 
  timeLeft, 
  state, 
  onReset,
  isRunning,
  toggleTimer
}) => {
  // Helper to format time as MM:SS:ms
  const minutes = Math.floor(timeLeft / 60);
  const seconds = Math.floor(timeLeft % 60);
  const milliseconds = Math.floor((timeLeft % 1) * 100);

  const formatNum = (num: number) => num.toString().padStart(2, '0');

  // Dynamic Styles based on State
  let colorTheme = {
    text: 'text-cyan-400',
    border: 'border-cyan-500/30',
    glow: 'shadow-[0_0_30px_rgba(34,211,238,0.3)]',
    bg: 'bg-cyan-950/20',
    icon: <ShieldCheck className="w-12 h-12 mb-4 animate-pulse" />,
    label: 'EVACUATION ROUTE OPEN'
  };

  if (state === EvacuationState.WARNING) {
    colorTheme = {
      text: 'text-orange-400',
      border: 'border-orange-500/40',
      glow: 'shadow-[0_0_40px_rgba(251,146,60,0.4)]',
      bg: 'bg-orange-950/30',
      icon: <AlertTriangle className="w-12 h-12 mb-4 animate-bounce" />,
      label: 'CAUTION: BLAST DOORS CLOSING SOON'
    };
  } else if (state === EvacuationState.CRITICAL || state === EvacuationState.LOCKING) {
    colorTheme = {
      text: 'text-red-500',
      border: 'border-red-600',
      glow: 'shadow-[0_0_60px_rgba(239,68,68,0.6)]',
      bg: 'bg-red-950/50',
      icon: <Siren className="w-12 h-12 mb-4 animate-spin" />,
      label: state === EvacuationState.LOCKING ? 'AUTOMATED SEALING SEQUENCE INITIATED' : 'CRITICAL WARNING: EVACUATE IMMEDIATELY'
    };
  } else if (state === EvacuationState.LOCKED) {
    colorTheme = {
      text: 'text-gray-500',
      border: 'border-gray-700',
      glow: 'shadow-none',
      bg: 'bg-gray-900',
      icon: <Lock className="w-12 h-12 mb-4" />,
      label: 'ACCESS DENIED: SECTOR SEALED'
    };
  }

  const containerAnimation = state === EvacuationState.CRITICAL || state === EvacuationState.LOCKING 
    ? 'animate-pulse-fast border-4' 
    : 'border-2';

  const isLocked = state === EvacuationState.LOCKED;

  return (
    <div className={`relative z-20 flex flex-col items-center justify-center p-8 rounded-xl backdrop-blur-sm transition-all duration-500 ${colorTheme.bg} ${colorTheme.border} ${containerAnimation} ${colorTheme.glow}`}>
      
      <div className={`${colorTheme.text} transition-colors duration-300`}>
        {colorTheme.icon}
      </div>

      <h1 className={`text-3xl md:text-5xl font-display uppercase tracking-widest mb-8 text-center ${colorTheme.text} drop-shadow-md`}>
        {isLocked ? 'DOOR SEALED' : '{撤离通道倒计时}'}
      </h1>

      <div className={`font-mono text-7xl md:text-9xl tracking-wider tabular-nums font-bold ${colorTheme.text} drop-shadow-[0_0_10px_currentColor]`}>
        {isLocked ? (
          <span>00:00:00</span>
        ) : (
          <>
            <span>{formatNum(minutes)}</span>
            <span className="opacity-50 mx-2">:</span>
            <span>{formatNum(seconds)}</span>
            <span className="text-4xl md:text-5xl opacity-70 ml-2">.{formatNum(milliseconds)}</span>
          </>
        )}
      </div>

      <div className={`mt-6 text-xl md:text-2xl font-mono tracking-widest uppercase text-center ${colorTheme.text}`}>
        {colorTheme.label}
      </div>

      {/* Controls */}
      <div className="mt-12 flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-6 z-30 w-full md:w-auto">
        <button 
          onClick={toggleTimer}
          disabled={isLocked && timeLeft <= 0}
          className={`group flex items-center justify-center space-x-2 px-8 py-3 rounded border-2 text-lg font-bold font-mono uppercase tracking-wider transition-all duration-200 outline-none
            ${isLocked
              ? 'border-gray-700 text-gray-700 cursor-not-allowed'
              : isRunning 
                ? 'border-yellow-500/50 text-yellow-500 hover:bg-yellow-500/20 hover:shadow-[0_0_20px_rgba(234,179,8,0.4)]' 
                : 'border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/20 hover:shadow-[0_0_20px_rgba(34,211,238,0.4)]'
            }`}
        >
          {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          <span>{isLocked ? 'LOCKED' : (isRunning ? '暂停 (PAUSE)' : '开始计时 (START)')}</span>
        </button>
        
        <button 
          onClick={onReset}
          className="group flex items-center justify-center space-x-2 px-8 py-3 rounded border-2 border-red-500/50 text-red-400 hover:bg-red-500/20 hover:shadow-[0_0_20px_rgba(239,68,68,0.4)] text-lg font-bold font-mono uppercase tracking-wider transition-all duration-200 outline-none"
        >
          <RotateCcw className="w-5 h-5 group-hover:-rotate-90 transition-transform duration-300" />
          <span>重置 (RESET)</span>
        </button>
      </div>
    </div>
  );
};