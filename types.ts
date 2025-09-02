export interface SwingAnalysis {
  carryDistance: number;
  totalDistance: number;
  clubHeadSpeed: number;
  ballSpeed: number;
  smashFactor: number;
  launchAngle: number;
  backspin: number;
  apexHeight: number;
  swingTempo: string;
  swingPath: string;
  clubType: string;
  environment: string;
  feedback: string;
}

export interface RoboflowPrediction {
  x: number; // center x
  y: number; // center y
  width: number;
  height: number;
  class: string;
  confidence: number;
  class_id: number;
}

export interface YoloAnalysisResults {
  estimatedClubSpeed: number; // pixels/second
  estimatedBallSpeed: number; // pixels/second
  estimatedSmashFactor: number;
  processingTime: number; // in seconds
}

export interface FrameData {
  timestamp: number;
  predictions: RoboflowPrediction[];
}

export interface RoboflowConfig {
  modelUrl: string;
}
