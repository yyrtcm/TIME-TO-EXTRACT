import React from 'react';
import { EvacuationState } from '../types';

interface DoorMechanismProps {
  state: EvacuationState;
  progress: number; // 0 to 100 representing closure percentage
}

export const DoorMechanism: React.FC<DoorMechanismProps> = ({ state, progress }) => {
  // Calculate door positions based on state/progress
  // If locked, closed (50%). If locking, animate. If open, 0%.
  
  let leftWidth = '0%';
  let rightWidth = '0%';
  let opacity = 0.8;
  let colorClass = 'bg-cyan-900/50 border-cyan-500';

  if (state === EvacuationState.LOCKED) {
    leftWidth = '50%';
    rightWidth = '50%';
    colorClass = 'bg-red-950 border-red-600';
    opacity = 1;
  } else if (state === EvacuationState.LOCKING) {
    // Progress 0 -> 1 over 5 seconds roughly
    const percentage = Math.min(Math.max(progress, 0), 100) / 2; // Max 50% each side
    leftWidth = `${percentage}%`;
    rightWidth = `${percentage}%`;
    colorClass = 'bg-red-900/80 border-red-500';
  } else if (state === EvacuationState.CRITICAL) {
    colorClass = 'bg-red-900/20 border-red-500';
  } else if (state === EvacuationState.WARNING) {
    colorClass = 'bg-orange-900/20 border-orange-500';
  }

  return (
    <div className="absolute inset-0 pointer-events-none z-10 flex overflow-hidden">
      {/* Left Door */}
      <div 
        className={`h-full border-r-4 transition-all duration-300 ease-linear relative ${colorClass}`}
        style={{ width: leftWidth, opacity }}
      >
        <div className="absolute right-2 top-1/2 -translate-y-1/2 w-2 h-32 bg-stripes opacity-50"></div>
        {state === EvacuationState.LOCKED && (
           <div className="absolute right-4 top-1/2 -translate-y-1/2 text-red-500 font-display text-6xl rotate-90 whitespace-nowrap opacity-20">
             LOCKED
           </div>
        )}
      </div>

      {/* Center Gap / Visual Context */}
      <div className="flex-1"></div>

      {/* Right Door */}
      <div 
        className={`h-full border-l-4 transition-all duration-300 ease-linear relative ${colorClass}`}
        style={{ width: rightWidth, opacity }}
      >
         <div className="absolute left-2 top-1/2 -translate-y-1/2 w-2 h-32 bg-stripes opacity-50"></div>
         {state === EvacuationState.LOCKED && (
           <div className="absolute left-4 top-1/2 -translate-y-1/2 text-red-500 font-display text-6xl -rotate-90 whitespace-nowrap opacity-20">
             LOCKED
           </div>
        )}
      </div>
      
      {/* Hazard Stripes Pattern definition for CSS */}
      <style>{`
        .bg-stripes {
          background: repeating-linear-gradient(
            45deg,
            transparent,
            transparent 10px,
            #000 10px,
            #000 20px
          );
        }
      `}</style>
    </div>
  );
};