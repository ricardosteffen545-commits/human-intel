import { Command } from 'commander';
import { QuantumSubnetController, Subnet } from '../core/subnet-controller.js';
import { TrafficPredictor } from '../ml/traffic-predictor.js';

export function createCLI(): Command {
  const program = new Command();

  program
    .name('quantum-subnet')
    .description('Quantum-inspired subnet optimization CLI')
    .version('1.0.0');

  program
    .command('optimize')
    .description('Optimize subnet allocations using quantum-inspired algorithms')
    .requiredOption('-s, --subnets <file>', 'JSON file containing subnet definitions')
    .option('-v, --verbose', 'Verbose output')
    .action(async (options) => {
      try {
        const fs = await import('fs/promises');
        const data = await fs.readFile(options.subnets, 'utf-8');
        const subnets: Subnet[] = JSON.parse(data);

        console.log(`Initializing controller with ${subnets.length} subnets...`);
        const controller = new QuantumSubnetController(subnets);

        console.log('Running quantum optimization...');
        const result = await controller.optimize();

        console.log('\nOptimization Results:');
        console.log(`Efficiency: ${(result.efficiency * 100).toFixed(2)}%`);
        console.log(`Convergence Steps: ${result.convergenceSteps}`);
        console.log('\nSubnet Allocations:');

        result.subnetAllocations.forEach((allocation, id) => {
          const subnet = subnets.find(s => s.id === id);
          const utilization = subnet ? (allocation / subnet.capacity * 100).toFixed(2) : 'N/A';
          console.log(`  ${id}: ${allocation.toFixed(2)} units (${utilization}% utilization)`);
        });
      } catch (error) {
        console.error('Error:', error);
        process.exit(1);
      }
    });

  program
    .command('predict')
    .description('Predict traffic patterns for a subnet')
    .requiredOption('-i, --id <subnetId>', 'Subnet ID')
    .requiredOption('-h, --history <file>', 'JSON file containing traffic history')
    .option('-t, --horizon <ms>', 'Prediction horizon in milliseconds', '60000')
    .action(async (options) => {
      try {
        const fs = await import('fs/promises');
        const data = await fs.readFile(options.history, 'utf-8');
        const history = JSON.parse(data);

        const predictor = new TrafficPredictor();

        history.forEach((pattern: any) => {
          predictor.recordTraffic(pattern);
        });

        const prediction = predictor.predict(options.id, parseInt(options.horizon));

        if (!prediction) {
          console.error('Insufficient data for prediction');
          process.exit(1);
        }

        console.log(`\nTraffic Prediction for ${options.id}:`);
        console.log(`  Predicted Load: ${prediction.predictedLoad.toFixed(2)}`);
        console.log(`  Confidence: ${(prediction.confidence * 100).toFixed(2)}%`);
        console.log(`  Trend: ${prediction.trend}`);
      } catch (error) {
        console.error('Error:', error);
        process.exit(1);
      }
    });

  program
    .command('generate-sample')
    .description('Generate sample subnet configuration')
    .option('-n, --num <count>', 'Number of subnets to generate', '5')
    .option('-o, --output <file>', 'Output file', 'subnets.json')
    .action(async (options) => {
      const numSubnets = parseInt(options.num);
      const subnets: Subnet[] = [];

      for (let i = 0; i < numSubnets; i++) {
        subnets.push({
          id: `subnet-${i + 1}`,
          cidr: `10.${i}.0.0/24`,
          capacity: Math.floor(Math.random() * 900) + 100,
          currentLoad: Math.floor(Math.random() * 50),
          priority: Math.floor(Math.random() * 10) + 1,
          latency: Math.floor(Math.random() * 100) + 10
        });
      }

      const fs = await import('fs/promises');
      await fs.writeFile(options.output, JSON.stringify(subnets, null, 2));
      console.log(`Generated ${numSubnets} sample subnets in ${options.output}`);
    });

  return program;
}
