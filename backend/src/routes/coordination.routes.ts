import { Router, Request, Response } from 'express';
import { MemoryStore } from '../memory/memory-store';
import { PerceptionAgent } from '../agents/perception/perception-agent';
import { ReasoningAgent } from '../agents/reasoning/reasoning-agent';
import { PlanningAgent } from '../agents/planning/planning-agent';
import { VerificationAgent } from '../agents/verification/verification-agent';
import { createInitialEmergencyState } from '../graph/state';

const router = Router();

// POST /api/coordination/match
router.post('/match', async (req: Request, res: Response) => {
  const request = req.body;
  let state = createInitialEmergencyState(request);
  state = await PerceptionAgent.execute(state);
  state = await ReasoningAgent.execute(state);

  res.json({
    candidates: state.candidateResources,
    couriers: state.candidateCouriers,
    assessment: state.reasoningAssessment,
  });
});

// POST /api/coordination/plan
router.post('/plan', async (req: Request, res: Response) => {
  const request = req.body;
  let state = createInitialEmergencyState(request);
  state = await PerceptionAgent.execute(state);
  state = await ReasoningAgent.execute(state);
  state = await PlanningAgent.execute(state);

  res.json({
    plan: state.plan,
    status: state.status,
  });
});

// POST /api/coordination/verify
router.post('/verify', async (req: Request, res: Response) => {
  const memory = MemoryStore.getInstance();
  const requestId = req.body.requestId;
  const state = memory.getState(requestId);

  if (!state) {
    res.status(404).json({ error: 'Coordination state not found' });
    return;
  }

  const verifiedState = await VerificationAgent.execute(state);
  res.json({
    verification: verifiedState.verificationResult,
    status: verifiedState.status,
  });
});

export default router;
