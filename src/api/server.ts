import express, { Request, Response } from 'express';
import { QuantumSubnetController, Subnet } from '../core/subnet-controller.js';
import { TrafficPredictor } from '../ml/traffic-predictor.js';
import { AnomalyDetector } from '../ml/anomaly-detector.js';
import { z } from 'zod';

const SubnetSchema = z.object({
  id: z.string(),
  cidr: z.string(),
  capacity: z.number().positive(),
  currentLoad: z.number().min(0),
  priority: z.number().min(1).max(10),
  latency: z.number().min(0)
});

const TrafficPatternSchema = z.object({
  timestamp: z.number(),
  load: z.number().min(0),
  subnetId: z.string()
});

export class OptimizationServer {
  private app: express.Application;
  private controller: QuantumSubnetController | null = null;
  private predictor: TrafficPredictor;
  private anomalyDetector: AnomalyDetector;

  constructor() {
    this.app = express();
    this.predictor = new TrafficPredictor();
    this.anomalyDetector = new AnomalyDetector();
    this.setupMiddleware();
    this.setupRoutes();
  }

  private setupMiddleware(): void {
    this.app.use(express.json());
    this.app.use((req, res, next) => {
      console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
      next();
    });
  }

  private setupRoutes(): void {
    this.app.get('/health', (req: Request, res: Response) => {
      res.json({ status: 'healthy', timestamp: Date.now() });
    });

    this.app.post('/subnets/initialize', async (req: Request, res: Response) => {
      try {
        const subnets = z.array(SubnetSchema).parse(req.body.subnets);
        this.controller = new QuantumSubnetController(subnets);
        res.json({ message: 'Subnets initialized successfully', count: subnets.length });
      } catch (error) {
        res.status(400).json({ error: 'Invalid subnet data', details: error });
      }
    });

    this.app.post('/optimize', async (req: Request, res: Response) => {
      if (!this.controller) {
        res.status(400).json({ error: 'Controller not initialized. Call /subnets/initialize first' });
        return;
      }

      try {
        const result = await this.controller.optimize();
        const allocations = Object.fromEntries(result.subnetAllocations);
        res.json({
          allocations,
          efficiency: result.efficiency,
          convergenceSteps: result.convergenceSteps
        });
      } catch (error) {
        res.status(500).json({ error: 'Optimization failed', details: error });
      }
    });

    this.app.post('/traffic/record', (req: Request, res: Response) => {
      try {
        const pattern = TrafficPatternSchema.parse(req.body);
        this.predictor.recordTraffic(pattern);
        res.json({ message: 'Traffic pattern recorded', subnetId: pattern.subnetId });
      } catch (error) {
        res.status(400).json({ error: 'Invalid traffic pattern', details: error });
      }
    });

    this.app.get('/traffic/predict/:subnetId', (req: Request, res: Response) => {
      const { subnetId } = req.params;
      const horizonMs = parseInt(req.query.horizon as string) || 60000;

      const prediction = this.predictor.predict(subnetId, horizonMs);

      if (!prediction) {
        res.status(404).json({ error: 'Insufficient data for prediction' });
        return;
      }

      res.json(prediction);
    });

    this.app.get('/subnets/:id', (req: Request, res: Response) => {
      if (!this.controller) {
        res.status(400).json({ error: 'Controller not initialized' });
        return;
      }

      const subnet = this.controller.getSubnetMetrics(req.params.id);
      if (!subnet) {
        res.status(404).json({ error: 'Subnet not found' });
        return;
      }

      res.json(subnet);
    });

    this.app.put('/subnets/:id/load', (req: Request, res: Response) => {
      if (!this.controller) {
        res.status(400).json({ error: 'Controller not initialized' });
        return;
      }

      const { newLoad } = req.body;
      if (typeof newLoad !== 'number' || newLoad < 0) {
        res.status(400).json({ error: 'Invalid load value' });
        return;
      }

      const success = this.controller.updateSubnetLoad(req.params.id, newLoad);
      if (!success) {
        res.status(404).json({ error: 'Subnet not found' });
        return;
      }

      res.json({ message: 'Load updated successfully' });
    });
  }

  start(port: number = 3000): void {
    this.app.listen(port, () => {
      console.log(`Quantum Subnet Controller API running on port ${port}`);
    });
  }
}
