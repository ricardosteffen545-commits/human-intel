import { describe, it, expect, beforeEach } from 'vitest';
import { TrafficPredictor, TrafficPattern } from '../traffic-predictor.js';

describe('TrafficPredictor', () => {
  let predictor: TrafficPredictor;

  beforeEach(() => {
    predictor = new TrafficPredictor();
  });

  it('should record traffic patterns', () => {
    const pattern: TrafficPattern = {
      timestamp: Date.now(),
      load: 100,
      subnetId: 'test-subnet'
    };

    predictor.recordTraffic(pattern);
    expect(predictor.getHistorySize('test-subnet')).toBe(1);
  });

  it('should return null for insufficient data', () => {
    const pattern: TrafficPattern = {
      timestamp: Date.now(),
      load: 100,
      subnetId: 'test-subnet'
    };

    predictor.recordTraffic(pattern);
    const prediction = predictor.predict('test-subnet');
    expect(prediction).toBeNull();
  });

  it('should predict with sufficient data', () => {
    const baseTime = Date.now();
    for (let i = 0; i < 20; i++) {
      predictor.recordTraffic({
        timestamp: baseTime + i * 1000,
        load: 100 + i * 5,
        subnetId: 'test-subnet'
      });
    }

    const prediction = predictor.predict('test-subnet');
    expect(prediction).not.toBeNull();
    expect(prediction?.predictedLoad).toBeGreaterThan(0);
    expect(prediction?.confidence).toBeGreaterThanOrEqual(0);
    expect(prediction?.confidence).toBeLessThanOrEqual(1);
  });

  it('should detect increasing trend', () => {
    const baseTime = Date.now();
    for (let i = 0; i < 30; i++) {
      predictor.recordTraffic({
        timestamp: baseTime + i * 1000,
        load: 100 + i * 10,
        subnetId: 'test-subnet'
      });
    }

    const prediction = predictor.predict('test-subnet');
    expect(prediction?.trend).toBe('increasing');
  });

  it('should clear history', () => {
    predictor.recordTraffic({
      timestamp: Date.now(),
      load: 100,
      subnetId: 'test-subnet'
    });

    predictor.clearHistory('test-subnet');
    expect(predictor.getHistorySize('test-subnet')).toBe(0);
  });
});
