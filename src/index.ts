import { createCLI } from './cli/commands.js';
import { OptimizationServer } from './api/server.js';

const mode = process.argv[2];

if (mode === 'server') {
  const port = parseInt(process.env.PORT || '3000');
  const server = new OptimizationServer();
  server.start(port);
} else {
  const program = createCLI();
  program.parse(process.argv);
}
