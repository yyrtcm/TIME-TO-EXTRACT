import React, { useState, useEffect, useRef } from 'react';
import { EvacuationState, TimerConfig } from './types';
import { CountdownDisplay } from './components/CountdownDisplay';
import { DoorMechanism } from './components/DoorMechanism';

const CONFIG: TimerConfig = {
  initialTime: 120, // 2 minutes
  warningThreshold: 30,
  criticalThreshold: 15,
  lockingThreshold: 5,
};

const App: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState<number>(CONFIG.initialTime);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  
  // Calculate current state based on time
  const currentState = (t: number): EvacuationState => {
    if (t <= 0) return EvacuationState.LOCKED;
    if (t <= CONFIG.lockingThreshold) return EvacuationState.LOCKING;
    if (t <= CONFIG.criticalThreshold) return EvacuationState.CRITICAL;
    if (t <= CONFIG.warningThreshold) return EvacuationState.WARNING;
    return EvacuationState.SAFE;
  };

  const status = currentState(timeLeft);
  
  // Refs for timer logic
  const lastTimeRef = useRef<number>(Date.now());
  const requestRef = useRef<number | null>(null);
  const timeLeftRef = useRef<number>(timeLeft);

  // Keep ref in sync with state for the animation loop to access current value
  useEffect(() => {
    timeLeftRef.current = timeLeft;
  }, [timeLeft]);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    lastTimeRef.current = Date.now();

    const animate = () => {
      const now = Date.now();
      const delta = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      // Check ref to see if we should stop
      if (timeLeftRef.current <= 0) {
        setTimeLeft(0);
        setIsRunning(false);
        return;
      }

      setTimeLeft((prev) => {
        const newTime = Math.max(0, prev - delta);
        return newTime;
      });

      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [isRunning]);

  // Determine locking progress (0% to 100%) for the 5s window
  // 5s remaining = 0%, 0s remaining = 100%
  const getLockingProgress = () => {
    if (status !== EvacuationState.LOCKING && status !== EvacuationState.LOCKED) return 0;
    if (status === EvacuationState.LOCKED) return 100;
    
    // Time is between 5 and 0
    const timeInLockPhase = CONFIG.lockingThreshold - timeLeft;
    return (timeInLockPhase / CONFIG.lockingThreshold) * 100;
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(CONFIG.initialTime);
  };

  const toggleTimer = () => {
    if (timeLeft <= 0) return; // Cannot toggle if locked
    setIsRunning(!isRunning);
  };

  return (
    <div className="relative min-h-screen w-full bg-slate-950 flex flex-col items-center justify-center overflow-hidden">
      
      {/* Background Grids/Decorations */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,24,27,0.8)_2px,transparent_2px),linear-gradient(90deg,rgba(18,24,27,0.8)_2px,transparent_2px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,#000_70%,transparent_100%)] z-0 pointer-events-none"></div>
      
      {/* Dynamic Lighting Background */}
      <div className={`absolute inset-0 transition-colors duration-1000 z-0 opacity-20 pointer-events-none
        ${status === EvacuationState.SAFE ? 'bg-cyan-900' : ''}
        ${status === EvacuationState.WARNING ? 'bg-orange-900' : ''}
        ${status === EvacuationState.CRITICAL ? 'bg-red-900 animate-pulse' : ''}
        ${status === EvacuationState.LOCKING ? 'bg-red-950 animate-flash' : ''}
        ${status === EvacuationState.LOCKED ? 'bg-black' : ''}
      `}></div>

      {/* The Blast Doors */}
      <DoorMechanism state={status} progress={getLockingProgress()} />

      {/* Main Timer Interface */}
      <div className="w-full max-w-4xl px-4">
         <CountdownDisplay 
            timeLeft={timeLeft} 
            state={status} 
            onReset={handleReset} 
            isRunning={isRunning}
            toggleTimer={toggleTimer}
          />
      </div>

      {/* Footer / Ambient Text */}
      <div className="absolute bottom-4 left-0 right-0 text-center font-mono text-xs text-slate-600 z-0">
        SYSTEM STATUS: {status} // FACILITY: SECTOR 7 // PROTOCOL: OMEGA
      </div>

    </div>
  );
};

export default App;