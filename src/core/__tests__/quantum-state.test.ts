import { describe, it, expect } from 'vitest';
import { QuantumState } from '../quantum-state.js';

describe('QuantumState', () => {
  it('should initialize with correct number of qubits', () => {
    const state = new QuantumState(3);
    expect(state.getState().length).toBe(3);
  });

  it('should apply Hadamard gate correctly', () => {
    const state = new QuantumState(1);
    state.applyHadamard(0);
    const probabilities = state.getProbabilities();
    expect(probabilities[0]).toBeCloseTo(0.5, 1);
  });

  it('should measure qubit state', () => {
    const state = new QuantumState(1);
    const measurement = state.measure(0);
    expect([0, 1]).toContain(measurement);
  });

  it('should entangle qubits', () => {
    const state = new QuantumState(2);
    state.entangle(0, 1);
    const qubits = state.getState();
    expect(qubits[0].alpha).not.toBe(qubits[1].alpha);
  });

  it('should return correct probabilities', () => {
    const state = new QuantumState(2);
    const probabilities = state.getProbabilities();
    expect(probabilities.length).toBe(2);
    probabilities.forEach(p => {
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThanOrEqual(1);
    });
  });
});
