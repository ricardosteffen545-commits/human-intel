export interface QubitState {
  alpha: number;
  beta: number;
}

export class QuantumState {
  private qubits: QubitState[];

  constructor(numQubits: number) {
    this.qubits = Array(numQubits).fill(null).map(() => ({
      alpha: 1 / Math.sqrt(2),
      beta: 1 / Math.sqrt(2)
    }));
  }

  applyHadamard(qubitIndex: number): void {
    const { alpha, beta } = this.qubits[qubitIndex];
    const factor = 1 / Math.sqrt(2);
    this.qubits[qubitIndex] = {
      alpha: factor * (alpha + beta),
      beta: factor * (alpha - beta)
    };
  }

  applyRotation(qubitIndex: number, theta: number): void {
    const { alpha, beta } = this.qubits[qubitIndex];
    const cos = Math.cos(theta / 2);
    const sin = Math.sin(theta / 2);
    this.qubits[qubitIndex] = {
      alpha: cos * alpha - sin * beta,
      beta: sin * alpha + cos * beta
    };
  }

  measure(qubitIndex: number): number {
    const { alpha } = this.qubits[qubitIndex];
    const probability = alpha * alpha;
    return Math.random() < probability ? 0 : 1;
  }

  entangle(qubit1: number, qubit2: number): void {
    const state1 = this.qubits[qubit1];
    const state2 = this.qubits[qubit2];

    const factor = 1 / Math.sqrt(2);
    this.qubits[qubit1] = {
      alpha: factor * (state1.alpha + state2.alpha),
      beta: factor * (state1.beta + state2.beta)
    };
    this.qubits[qubit2] = {
      alpha: factor * (state1.alpha - state2.alpha),
      beta: factor * (state1.beta - state2.beta)
    };
  }

  getState(): QubitState[] {
    return [...this.qubits];
  }

  getProbabilities(): number[] {
    return this.qubits.map(q => q.alpha * q.alpha);
  }
}
