import { QuantumState } from './quantum-state.js';

export interface Subnet {
  id: string;
  cidr: string;
  capacity: number;
  currentLoad: number;
  priority: number;
  latency: number;
}

export interface OptimizationResult {
  subnetAllocations: Map<string, number>;
  efficiency: number;
  convergenceSteps: number;
}

export class QuantumSubnetController {
  private quantumState: QuantumState;
  private subnets: Map<string, Subnet>;
  private readonly maxIterations = 100;
  private readonly convergenceThreshold = 0.001;

  constructor(subnets: Subnet[]) {
    this.quantumState = new QuantumState(subnets.length);
    this.subnets = new Map(subnets.map(s => [s.id, s]));
  }

  async optimize(): Promise<OptimizationResult> {
    const subnetArray = Array.from(this.subnets.values());
    const allocations = new Map<string, number>();

    let previousEfficiency = 0;
    let convergenceSteps = 0;

    for (let iteration = 0; iteration < this.maxIterations; iteration++) {
      subnetArray.forEach((_, index) => {
        this.quantumState.applyHadamard(index);

        const loadFactor = subnetArray[index].currentLoad / subnetArray[index].capacity;
        const rotationAngle = Math.PI * loadFactor;
        this.quantumState.applyRotation(index, rotationAngle);
      });

      for (let i = 0; i < subnetArray.length - 1; i += 2) {
        if (i + 1 < subnetArray.length) {
          this.quantumState.entangle(i, i + 1);
        }
      }

      const probabilities = this.quantumState.getProbabilities();

      subnetArray.forEach((subnet, index) => {
        const optimalAllocation = probabilities[index] * subnet.capacity;
        allocations.set(subnet.id, optimalAllocation);
      });

      const currentEfficiency = this.calculateEfficiency(allocations);

      if (Math.abs(currentEfficiency - previousEfficiency) < this.convergenceThreshold) {
        convergenceSteps = iteration + 1;
        break;
      }

      previousEfficiency = currentEfficiency;
      convergenceSteps = iteration + 1;
    }

    return {
      subnetAllocations: allocations,
      efficiency: previousEfficiency,
      convergenceSteps
    };
  }

  private calculateEfficiency(allocations: Map<string, number>): number {
    let totalUtilization = 0;
    let totalCapacity = 0;
    let balanceScore = 0;

    const subnetArray = Array.from(this.subnets.values());

    subnetArray.forEach(subnet => {
      const allocation = allocations.get(subnet.id) || 0;
      const utilization = allocation / subnet.capacity;

      totalUtilization += allocation;
      totalCapacity += subnet.capacity;

      const loadBalance = 1 - Math.abs(0.7 - utilization);
      const priorityWeight = subnet.priority / 10;
      const latencyPenalty = 1 - (subnet.latency / 1000);

      balanceScore += loadBalance * priorityWeight * latencyPenalty;
    });

    const utilizationRatio = totalUtilization / totalCapacity;
    const normalizedBalance = balanceScore / subnetArray.length;

    return (utilizationRatio * 0.6) + (normalizedBalance * 0.4);
  }

  getSubnetMetrics(subnetId: string): Subnet | undefined {
    return this.subnets.get(subnetId);
  }

  updateSubnetLoad(subnetId: string, newLoad: number): boolean {
    const subnet = this.subnets.get(subnetId);
    if (subnet) {
      subnet.currentLoad = Math.min(newLoad, subnet.capacity);
      return true;
    }
    return false;
  }
}
