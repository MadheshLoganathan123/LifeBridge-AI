import { createApp } from './app';
import { config } from './config/env';

const app = createApp();

const server = app.listen(config.port, '0.0.0.0', () => {
  console.log(`
========================================================================
  LIFEBRIDGE AI — Autonomous Healthcare Coordination Engine
========================================================================
  Server listening on:  http://0.0.0.0:${config.port}
  Environment:          ${config.env}
  LLM Provider:         ${config.llm.provider} (${config.llm.model})
  Routing Engine:       ${config.routing.useMockRouting ? 'Haversine/Mock' : config.routing.osrmUrl}
  Agent Architecture:   Perceive -> Reason -> Plan -> Act -> Verify -> Recover
========================================================================
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('[Server] SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    process.exit(0);
  });
});
