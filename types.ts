export enum EvacuationState {
  SAFE = 'SAFE',       // > 30s
  WARNING = 'WARNING', // <= 30s
  CRITICAL = 'CRITICAL', // <= 15s
  LOCKING = 'LOCKING', // <= 5s
  LOCKED = 'LOCKED'    // 0s
}

export interface TimerConfig {
  initialTime: number; // in seconds
  warningThreshold: number;
  criticalThreshold: number;
  lockingThreshold: number;
}