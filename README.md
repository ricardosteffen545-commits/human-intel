# Human Intel - Quantum Subnet Controller

A quantum-inspired network controller for human intelligence data collection, correlation, and analysis.

## Features

### Quantum Subnet Controller
- Node registration and management with quantum-inspired state modeling
- Quantum entanglement simulation for node relationships
- Automatic coherence maintenance and decoherence handling
- Optimal path finding through entangled networks
- Real-time network state monitoring

### Intelligence Collection System
- Multi-source intelligence ingestion (HUMINT, SIGINT, OSINT, TECHINT, GEOINT)
- Automatic correlation engine for related intelligence
- Classification and priority management
- Verification workflow
- Advanced querying and filtering

### Real-time Updates
- WebSocket support for live event streaming
- Network topology changes
- Intelligence ingestion notifications
- Correlation alerts

## Quick Start

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```

### Build
```bash
npm run build
npm start
```

### Docker
```bash
docker-compose up -d
```

## API Endpoints

### Health Check
- `GET /health` - System status and statistics

### Quantum Network
- `POST /quantum/node` - Register a new network node
- `POST /quantum/entangle` - Entangle two nodes
- `GET /quantum/network` - Get network state

### Intelligence Operations
- `POST /intel/source` - Register an intelligence source
- `POST /intel/ingest` - Ingest new intelligence data
- `GET /intel/query` - Query intelligence with filters
- `GET /intel/correlations/:intelId` - Get correlated intelligence
- `POST /intel/verify/:intelId` - Verify intelligence

## Architecture

```
src/
├── quantum/
│   └── subnet-controller.ts    # Quantum-inspired network management
├── intel/
│   ├── schemas.ts               # Data schemas and validation
│   └── collector.ts             # Intelligence collection engine
├── api/
│   └── server.ts                # REST API and WebSocket server
└── index.ts                     # Application entry point
```

## Technology Stack

- TypeScript
- Express.js
- WebSocket (ws)
- Zod (validation)
- Node.js 20+

---

Built by Terragon Labs