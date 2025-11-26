export interface TrafficPattern {
  timestamp: number;
  load: number;
  subnetId: string;
}

export interface PredictionResult {
  predictedLoad: number;
  confidence: number;
  trend: 'increasing' | 'decreasing' | 'stable';
}

export class TrafficPredictor {
  private history: Map<string, TrafficPattern[]>;
  private readonly maxHistorySize = 1000;
  private readonly minSamplesForPrediction = 10;

  constructor() {
    this.history = new Map();
  }

  recordTraffic(pattern: TrafficPattern): void {
    if (!this.history.has(pattern.subnetId)) {
      this.history.set(pattern.subnetId, []);
    }

    const subnetHistory = this.history.get(pattern.subnetId)!;
    subnetHistory.push(pattern);

    if (subnetHistory.length > this.maxHistorySize) {
      subnetHistory.shift();
    }
  }

  predict(subnetId: string, horizonMs: number = 60000): PredictionResult | null {
    const subnetHistory = this.history.get(subnetId);

    if (!subnetHistory || subnetHistory.length < this.minSamplesForPrediction) {
      return null;
    }

    const recentSamples = subnetHistory.slice(-50);

    const movingAverage = this.calculateMovingAverage(recentSamples);
    const exponentialSmoothing = this.calculateExponentialSmoothing(recentSamples);
    const linearRegression = this.calculateLinearTrend(recentSamples, horizonMs);

    const predictedLoad = (
      movingAverage * 0.3 +
      exponentialSmoothing * 0.4 +
      linearRegression * 0.3
    );

    const variance = this.calculateVariance(recentSamples);
    const confidence = Math.max(0, Math.min(1, 1 - (variance / 100)));

    const trend = this.determineTrend(recentSamples);

    return {
      predictedLoad: Math.max(0, predictedLoad),
      confidence,
      trend
    };
  }

  private calculateMovingAverage(samples: TrafficPattern[]): number {
    const sum = samples.reduce((acc, s) => acc + s.load, 0);
    return sum / samples.length;
  }

  private calculateExponentialSmoothing(samples: TrafficPattern[], alpha: number = 0.3): number {
    let smoothed = samples[0].load;
    for (let i = 1; i < samples.length; i++) {
      smoothed = alpha * samples[i].load + (1 - alpha) * smoothed;
    }
    return smoothed;
  }

  private calculateLinearTrend(samples: TrafficPattern[], horizonMs: number): number {
    const n = samples.length;
    const baseTime = samples[0].timestamp;

    const x = samples.map((s, i) => i);
    const y = samples.map(s => s.load);

    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((acc, xi, i) => acc + xi * y[i], 0);
    const sumX2 = x.reduce((acc, xi) => acc + xi * xi, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    const futureX = n + (horizonMs / 60000);
    return slope * futureX + intercept;
  }

  private calculateVariance(samples: TrafficPattern[]): number {
    const mean = this.calculateMovingAverage(samples);
    const squaredDiffs = samples.map(s => Math.pow(s.load - mean, 2));
    return squaredDiffs.reduce((a, b) => a + b, 0) / samples.length;
  }

  private determineTrend(samples: TrafficPattern[]): 'increasing' | 'decreasing' | 'stable' {
    if (samples.length < 3) return 'stable';

    const recent = samples.slice(-10);
    const older = samples.slice(-20, -10);

    const recentAvg = recent.reduce((acc, s) => acc + s.load, 0) / recent.length;
    const olderAvg = older.reduce((acc, s) => acc + s.load, 0) / older.length;

    const percentChange = ((recentAvg - olderAvg) / olderAvg) * 100;

    if (percentChange > 5) return 'increasing';
    if (percentChange < -5) return 'decreasing';
    return 'stable';
  }

  getHistorySize(subnetId: string): number {
    return this.history.get(subnetId)?.length || 0;
  }

  clearHistory(subnetId?: string): void {
    if (subnetId) {
      this.history.delete(subnetId);
    } else {
      this.history.clear();
    }
  }
}
