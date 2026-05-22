export interface Point {
  x: number;
  y: number;
}

export type SparkleType = 'tip' | 'path';

export interface Sparkle {
  x: number;
  y: number;
  size: number;
  alpha: number;
  phase: number;
  life: number;
  type: SparkleType;
}

export interface MagicState {
  isDrawComplete: boolean;
  showLogo: boolean;
  currentDrawLength: number;
  targetDrawLength: number;
}
