import { describe, it, expect, beforeEach } from 'vitest';
import { QuantumSubnetController, Subnet } from '../subnet-controller.js';

describe('QuantumSubnetController', () => {
  let testSubnets: Subnet[];

  beforeEach(() => {
    testSubnets = [
      {
        id: 'subnet-1',
        cidr: '10.0.1.0/24',
        capacity: 1000,
        currentLoad: 500,
        priority: 8,
        latency: 20
      },
      {
        id: 'subnet-2',
        cidr: '10.0.2.0/24',
        capacity: 2000,
        currentLoad: 1000,
        priority: 5,
        latency: 50
      }
    ];
  });

  it('should initialize with subnets', () => {
    const controller = new QuantumSubnetController(testSubnets);
    expect(controller.getSubnetMetrics('subnet-1')).toBeDefined();
  });

  it('should optimize subnet allocations', async () => {
    const controller = new QuantumSubnetController(testSubnets);
    const result = await controller.optimize();

    expect(result.subnetAllocations.size).toBe(2);
    expect(result.efficiency).toBeGreaterThan(0);
    expect(result.convergenceSteps).toBeGreaterThan(0);
  });

  it('should update subnet load', () => {
    const controller = new QuantumSubnetController(testSubnets);
    const success = controller.updateSubnetLoad('subnet-1', 750);
    expect(success).toBe(true);

    const subnet = controller.getSubnetMetrics('subnet-1');
    expect(subnet?.currentLoad).toBe(750);
  });

  it('should return false for non-existent subnet', () => {
    const controller = new QuantumSubnetController(testSubnets);
    const success = controller.updateSubnetLoad('non-existent', 100);
    expect(success).toBe(false);
  });

  it('should cap load at capacity', () => {
    const controller = new QuantumSubnetController(testSubnets);
    controller.updateSubnetLoad('subnet-1', 2000);

    const subnet = controller.getSubnetMetrics('subnet-1');
    expect(subnet?.currentLoad).toBe(1000);
  });
});
