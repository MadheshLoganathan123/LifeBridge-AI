import { Router, Request, Response } from 'express';
import { MemoryStore } from '../memory/memory-store';
import { LangGraphCoordinator } from '../graph/langgraph-coordinator';
import { EmergencyRequest } from '../types';

const router = Router();

// GET /api/emergency-requests
router.get('/', (_req: Request, res: Response) => {
  const memory = MemoryStore.getInstance();
  res.json(memory.listRequests());
});

// POST /api/emergency-requests
router.post('/', async (req: Request, res: Response) => {
  const memory = MemoryStore.getInstance();
  const coordinator = LangGraphCoordinator.getInstance();

  const body = req.body;
  if (!body.patientName || !body.hospital || !body.bloodGroup) {
    res.status(400).json({ error: 'patientName, hospital, and bloodGroup are required fields.' });
    return;
  }

  const id = `emg-${Date.now().toString().slice(-6)}`;
  const created: EmergencyRequest = {
    id,
    patientName: body.patientName,
    hospital: body.hospital,
    hospitalLocation: body.hospitalLocation || 'Mumbai Regional District',
    coordinates: body.coordinates || { latitude: 19.0657, longitude: 72.8687, address: body.hospitalLocation || 'Mumbai' },
    resourceType: body.resourceType || 'blood',
    bloodGroup: body.bloodGroup,
    quantity: Number(body.quantity) || 1,
    urgency: body.urgency || 'urgent',
    medicine: body.medicine || null,
    clinicalNotes: body.clinicalNotes || '',
    contactDoctor: body.contactDoctor || 'Duty Trauma Specialist',
    contactPhone: body.contactPhone || '+91-22-6800-9999',
    status: 'analyzing',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    matchSummary: 'Agent pipeline executing: Perceiving constraints and querying blood banks...',
    selectedResource: 'Autonomous matching in progress',
    etaMinutes: 0,
    confidence: 0,
    recoveryCount: 0,
    maxRetries: 3,
  };

  memory.saveRequest(created);

  // Trigger agent coordination pipeline
  try {
    const finalState = await coordinator.runWorkflow(created);
    res.status(201).json(finalState.request);
  } catch (err) {
    console.error('Workflow error:', err);
    res.status(201).json(created);
  }
});

// GET /api/emergency-requests/:id
router.get('/:id', (req: Request, res: Response) => {
  const memory = MemoryStore.getInstance();
  const request = memory.getRequest(req.params.id);
  if (!request) {
    res.status(404).json({ error: 'Emergency request not found' });
    return;
  }
  res.json(request);
});

// PATCH /api/emergency-requests/:id
router.patch('/:id', (req: Request, res: Response) => {
  const memory = MemoryStore.getInstance();
  const request = memory.getRequest(req.params.id);
  if (!request) {
    res.status(404).json({ error: 'Emergency request not found' });
    return;
  }

  const updated: EmergencyRequest = {
    ...request,
    ...req.body,
    updatedAt: new Date().toISOString(),
  };

  memory.saveRequest(updated);
  res.json(updated);
});

// DELETE /api/emergency-requests/:id
router.delete('/:id', (req: Request, res: Response) => {
  const memory = MemoryStore.getInstance();
  const deleted = memory.deleteRequest(req.params.id);
  if (!deleted) {
    res.status(404).json({ error: 'Emergency request not found' });
    return;
  }
  res.json({ message: 'Emergency request deleted successfully' });
});

// POST /api/emergency-requests/:id/recover
router.post('/:id/recover', async (req: Request, res: Response) => {
  const memory = MemoryStore.getInstance();
  const coordinator = LangGraphCoordinator.getInstance();
  const id = req.params.id;

  const request = memory.getRequest(id);
  if (!request) {
    res.status(404).json({ error: 'Emergency request not found' });
    return;
  }

  const previousResource = request.selectedResource;
  const recoveredState = await coordinator.triggerManualRecovery(id, req.body.reason || 'Simulated courier / blood bank failure');

  if (!recoveredState) {
    res.status(500).json({ error: 'Recovery execution failed' });
    return;
  }

  const recovered = !recoveredState.escalationRequired;
  res.json({
    request: recoveredState.request,
    message: recovered
      ? 'Autonomous recovery complete. The agent selected the next-best resource and courier.'
      : 'Recovery attempts exhausted. Emergency escalated to human dispatcher.',
    recovered,
    previousResource,
    newResource: recoveredState.request.selectedResource,
  });
});

export default router;
