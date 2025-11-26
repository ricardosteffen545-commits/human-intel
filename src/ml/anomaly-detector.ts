import { TrafficPattern } from './traffic-predictor.js';

export interface AnomalyAlert {
  subnetId: string;
  timestamp: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  type: 'spike' | 'drop' | 'pattern_change' | 'sustained_high';
  metrics: {
    currentLoad: number;
    expectedLoad: number;
    deviation: number;
  };
}

export class AnomalyDetector {
  private readonly thresholds = {
    low: 2.0,
    medium: 3.0,
    high: 4.0,
    critical: 5.0
  };

  detectAnomalies(
    currentPattern: TrafficPattern,
    historicalMean: number,
    historicalStdDev: number
  ): AnomalyAlert | null {
    const zScore = Math.abs((currentPattern.load - historicalMean) / historicalStdDev);

    if (zScore < this.thresholds.low) {
      return null;
    }

    const severity = this.calculateSeverity(zScore);
    const type = this.classifyAnomalyType(currentPattern.load, historicalMean);

    return {
      subnetId: currentPattern.subnetId,
      timestamp: currentPattern.timestamp,
      severity,
      type,
      metrics: {
        currentLoad: currentPattern.load,
        expectedLoad: historicalMean,
        deviation: zScore
      }
    };
  }

  private calculateSeverity(zScore: number): 'low' | 'medium' | 'high' | 'critical' {
    if (zScore >= this.thresholds.critical) return 'critical';
    if (zScore >= this.thresholds.high) return 'high';
    if (zScore >= this.thresholds.medium) return 'medium';
    return 'low';
  }

  private classifyAnomalyType(
    currentLoad: number,
    expectedLoad: number
  ): 'spike' | 'drop' | 'pattern_change' | 'sustained_high' {
    const ratio = currentLoad / expectedLoad;

    if (ratio > 2.0) return 'spike';
    if (ratio < 0.5) return 'drop';
    if (currentLoad > expectedLoad * 1.5) return 'sustained_high';
    return 'pattern_change';
  }
}
