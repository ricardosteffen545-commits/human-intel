import express from 'express';
import { WebSocketServer } from 'ws';
import { QuantumSubnetController } from '../quantum/subnet-controller.js';
import { IntelCollector } from '../intel/collector.js';
import { randomUUID } from 'crypto';

export class IntelServer {
  private app: express.Application;
  private wss: WebSocketServer | null = null;
  private quantumController: QuantumSubnetController;
  private intelCollector: IntelCollector;

  constructor(private port: number = 3000) {
    this.app = express();
    this.quantumController = new QuantumSubnetController();
    this.intelCollector = new IntelCollector();
    this.setupMiddleware();
    this.setupRoutes();
    this.setupEventHandlers();
  }

  private setupMiddleware(): void {
    this.app.use(express.json());
    this.app.use((req, res, next) => {
      console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
      next();
    });
  }

  private setupRoutes(): void {
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'operational',
        timestamp: Date.now(),
        network: this.quantumController.getNetworkState(),
        intel: this.intelCollector.getStats(),
      });
    });

    this.app.post('/quantum/node', (req, res) => {
      const { address, reliability } = req.body;

      const node = {
        id: randomUUID(),
        address,
        reliability: reliability || 0.95,
        latency: Math.random() * 100,
        quantumState: {
          id: randomUUID(),
          superposition: Array(4).fill(0).map(() => Math.random()),
          entangledWith: [],
          collapsed: false,
          timestamp: Date.now(),
        },
      };

      this.quantumController.registerNode(node);
      res.status(201).json({ nodeId: node.id, state: node });
    });

    this.app.post('/quantum/entangle', (req, res) => {
      const { nodeId1, nodeId2 } = req.body;
      const success = this.quantumController.entangleNodes(nodeId1, nodeId2);

      if (success) {
        res.json({ success: true, message: 'Nodes entangled successfully' });
      } else {
        res.status(400).json({ success: false, error: 'Failed to entangle nodes' });
      }
    });

    this.app.get('/quantum/network', (req, res) => {
      res.json(this.quantumController.getNetworkState());
    });

    this.app.post('/intel/source', (req, res) => {
      const { type, reliability, classification, originNode } = req.body;

      const source = {
        id: randomUUID(),
        type,
        reliability: reliability || 0.8,
        classification: classification || 'unclassified',
        originNode,
      };

      this.intelCollector.registerSource(source);
      res.status(201).json({ sourceId: source.id });
    });

    this.app.post('/intel/ingest', (req, res) => {
      const { sourceId, content, tags, priority } = req.body;

      try {
        const intelId = this.intelCollector.ingest(
          sourceId,
          content,
          tags || [],
          priority || 'medium'
        );
        res.status(201).json({ intelId });
      } catch (error) {
        res.status(400).json({ error: (error as Error).message });
      }
    });

    this.app.get('/intel/query', (req, res) => {
      const filters = {
        sourceType: req.query.sourceType as any,
        priority: req.query.priority as any,
        verified: req.query.verified === 'true',
        tags: req.query.tags ? (req.query.tags as string).split(',') : undefined,
        since: req.query.since ? parseInt(req.query.since as string) : undefined,
      };

      const results = this.intelCollector.query(filters);
      res.json({ count: results.length, results });
    });

    this.app.get('/intel/correlations/:intelId', (req, res) => {
      const correlations = this.intelCollector.getCorrelations(req.params.intelId);
      res.json({ intelId: req.params.intelId, correlations });
    });

    this.app.post('/intel/verify/:intelId', (req, res) => {
      const { verified } = req.body;
      this.intelCollector.verify(req.params.intelId, verified);
      res.json({ success: true });
    });
  }

  private setupEventHandlers(): void {
    this.quantumController.on('node:registered', (nodeId) => {
      this.broadcast({ type: 'quantum:node:registered', nodeId });
    });

    this.quantumController.on('nodes:entangled', (data) => {
      this.broadcast({ type: 'quantum:entangled', ...data });
    });

    this.quantumController.on('coherence:degraded', (nodeId) => {
      this.broadcast({ type: 'quantum:coherence:degraded', nodeId });
    });

    this.intelCollector.on('intel:ingested', (intel) => {
      this.broadcast({ type: 'intel:new', intel });
    });

    this.intelCollector.on('intel:correlated', (data) => {
      this.broadcast({ type: 'intel:correlation', ...data });
    });
  }

  private broadcast(message: any): void {
    if (!this.wss) return;

    const payload = JSON.stringify(message);
    this.wss.clients.forEach((client) => {
      if (client.readyState === 1) {
        client.send(payload);
      }
    });
  }

  start(): void {
    const server = this.app.listen(this.port, () => {
      console.log(`Human Intel Server running on port ${this.port}`);
    });

    this.wss = new WebSocketServer({ server });

    this.wss.on('connection', (ws) => {
      console.log('WebSocket client connected');
      ws.send(JSON.stringify({ type: 'connection:established', timestamp: Date.now() }));

      ws.on('close', () => {
        console.log('WebSocket client disconnected');
      });
    });
  }
}
