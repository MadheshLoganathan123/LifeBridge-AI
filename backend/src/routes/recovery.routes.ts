import { Router, Request, Response } from 'express';
import { MemoryStore } from '../memory/memory-store';
import { LangGraphCoordinator } from '../graph/langgraph-coordinator';

const router = Router();

// GET /api/recovery/:runId
router.get('/:runId', (req: Request, res: Response) => {
  const memory = MemoryStore.getInstance();
  const state = memory.getState(req.params.runId);

  if (!state) {
    res.status(404).json({ error: 'Recovery state not found' });
    return;
  }

  res.json({
    requestId: state.requestId,
    isRecovering: state.isRecovering,
    recoveryAttempts: state.recoveryAttempts,
    maxLimit: state.maxRecoveryLimit,
    escalationRequired: state.escalationRequired,
    escalationReason: state.escalationReason,
  });
});

// POST /api/recovery/:runId/retry
router.post('/:runId/retry', async (req: Request, res: Response) => {
  const coordinator = LangGraphCoordinator.getInstance();
  const state = await coordinator.triggerManualRecovery(req.params.runId, req.body.reason || 'Manual retry via recovery route');

  if (!state) {
    res.status(404).json({ error: 'Emergency case not found for recovery' });
    return;
  }

  res.json({
    message: state.escalationRequired ? 'Recovery limit exceeded, case escalated.' : 'Recovery successfully applied.',
    status: state.status,
    selectedResource: state.plan?.selectedResource.name,
    etaMinutes: state.plan?.totalEstimatedTimeMinutes,
    recoveryAttempts: state.recoveryAttempts,
  });
});

// POST /api/recovery/:runId/escalate
router.post('/:runId/escalate', (req: Request, res: Response) => {
  const memory = MemoryStore.getInstance();
  const state = memory.getState(req.params.runId);

  if (!state) {
    res.status(404).json({ error: 'Case not found' });
    return;
  }

  state.escalationRequired = true;
  state.escalationReason = req.body.reason || 'Manual dispatcher escalation initiated by operator.';
  state.status = 'escalated';
  memory.saveState(state);

  res.json({
    message: 'Case escalated to human dispatcher.',
    status: state.status,
    escalationReason: state.escalationReason,
  });
});

export default router;
