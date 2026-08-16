import { Router, Request, Response } from 'express';
import { MemoryStore } from '../memory/memory-store';
import { LangGraphCoordinator } from '../graph/langgraph-coordinator';
import { EmergencyRequest } from '../types';

const router = Router();

// POST /api/agent/run
router.post('/run', async (req: Request, res: Response) => {
  const coordinator = LangGraphCoordinator.getInstance();
  const memory = MemoryStore.getInstance();

  const requestId = req.body.requestId;
  let request: EmergencyRequest | undefined;

  if (requestId) {
    request = memory.getRequest(requestId);
  }

  if (!request) {
    const input = req.body.request || req.body;
    request = {
      id: `emg-${Date.now().toString().slice(-6)}`,
      patientName: input.patientName || 'Emergency Patient',
      hospital: input.hospital || 'Central Hospital',
      hospitalLocation: input.hospitalLocation || 'Mumbai',
      resourceType: input.resourceType || 'blood',
      bloodGroup: input.bloodGroup || 'O+',
      quantity: Number(input.quantity) || 2,
      urgency: input.urgency || 'critical',
      medicine: input.medicine || null,
      status: 'analyzing',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      matchSummary: 'Agent pipeline executing...',
      selectedResource: 'Evaluating candidates',
      etaMinutes: 0,
      confidence: 0,
      recoveryCount: 0,
      maxRetries: 3,
    };
    memory.saveRequest(request);
  }

  const runId = `run-${Date.now()}`;
  const finalState = await coordinator.runWorkflow(request, runId);

  res.status(200).json({
    runId,
    requestId: finalState.requestId,
    status: finalState.status,
    currentPhase: finalState.currentPhase,
    escalationRequired: finalState.escalationRequired,
    escalationReason: finalState.escalationReason,
    plan: finalState.plan,
    actions: finalState.actions,
    verification: finalState.verificationResult,
    recoveryAttempts: finalState.recoveryAttempts,
    events: finalState.events,
  });
});

// GET /api/agent/runs/:id/events
router.get('/runs/:id/events', (req: Request, res: Response) => {
  const memory = MemoryStore.getInstance();
  const events = memory.getEvents(req.params.id);
  res.json(events);
});

// GET /api/agent/runs/:id/status
router.get('/runs/:id/status', (req: Request, res: Response) => {
  const memory = MemoryStore.getInstance();
  const state = memory.getState(req.params.id);

  if (!state) {
    const request = memory.getRequest(req.params.id);
    if (!request) {
      res.status(404).json({ error: 'Agent run or request not found' });
      return;
    }
    res.json({
      requestId: request.id,
      status: request.status,
      currentPhase: 'confirmed',
      selectedResource: request.selectedResource,
      etaMinutes: request.etaMinutes,
      confidence: request.confidence,
    });
    return;
  }

  res.json({
    requestId: state.requestId,
    status: state.status,
    currentPhase: state.currentPhase,
    escalationRequired: state.escalationRequired,
    selectedResource: state.plan?.selectedResource.name,
    selectedCourier: state.plan?.selectedCourier.name,
    etaMinutes: state.plan?.totalEstimatedTimeMinutes,
    recoveryCount: state.recoveryAttempts.length,
  });
});

// POST /api/agent/runs/:id/retry
router.post('/runs/:id/retry', async (req: Request, res: Response) => {
  const coordinator = LangGraphCoordinator.getInstance();
  const result = await coordinator.triggerManualRecovery(req.params.id, req.body.reason || 'Manual retry requested by operator');

  if (!result) {
    res.status(404).json({ error: 'Could not retry agent run' });
    return;
  }

  res.json({
    message: 'Retry completed',
    status: result.status,
    currentPhase: result.currentPhase,
    plan: result.plan,
  });
});

export default router;
