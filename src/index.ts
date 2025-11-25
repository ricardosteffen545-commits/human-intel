import { IntelServer } from './api/server.js';

const port = process.env.PORT ? parseInt(process.env.PORT) : 3000;
const server = new IntelServer(port);

server.start();

console.log(`
╔═══════════════════════════════════════════════╗
║  HUMAN INTEL - Quantum Subnet Controller      ║
║  Terragon Labs                                ║
╚═══════════════════════════════════════════════╝
`);
