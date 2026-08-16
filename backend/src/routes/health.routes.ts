import { Router, Request, Response } from 'express';
import { config } from '../config/env';

const router = Router();

router.get('/healthz', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    env: config.env,
    uptimeSeconds: Math.floor(process.uptime()),
    agentEngine: 'LangGraph Autonomous Healthcare Coordination Core',
    llmProvider: config.llm.provider,
  });
});

router.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    env: config.env,
    uptimeSeconds: Math.floor(process.uptime()),
  });
});

export default router;
