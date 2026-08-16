import { describe, it, expect } from 'vitest';
import { LangGraphCoordinator } from '../../backend/src/graph/langgraph-coordinator';
import { MemoryStore } from '../../backend/src/memory/memory-store';
import { EmergencyRequest } from '../../backend/src/types';

describe('LifeBridge Agent Integration Workflow', () => {
  it('runs complete lifecycle: Perceive -> Reason -> Plan -> Act -> Verify -> Confirmed', async () => {
    const coordinator = LangGraphCoordinator.getInstance();
    const memory = MemoryStore.getInstance();

    const newRequest: EmergencyRequest = {
      id: `int-test-${Date.now()}`,
      patientName: 'Integration Test Patient',
      hospital: "St. Mary's Medical Centre",
      hospitalLocation: 'Bandra Kurla Complex, Mumbai',
      resourceType: 'blood',
      bloodGroup: 'O+',
      quantity: 2,
      urgency: 'critical',
      status: 'analyzing',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      matchSummary: '',
      selectedResource: '',
      etaMinutes: 0,
      confidence: 0,
      recoveryCount: 0,
      maxRetries: 3,
    };

    memory.saveRequest(newRequest);

    const finalState = await coordinator.runWorkflow(newRequest);

    expect(finalState.status).toBe('confirmed');
    expect(finalState.plan).toBeDefined();
    expect(finalState.plan?.selectedResource).toBeDefined();
    expect(finalState.plan?.selectedCourier).toBeDefined();
    expect(finalState.actions.length).toBeGreaterThan(0);
    expect(finalState.verificationResult?.verified).toBe(true);
    expect(finalState.events.length).toBeGreaterThanOrEqual(4);

    // Verify events were stored in memory audit trail
    const storedEvents = memory.getEvents(newRequest.id);
    expect(storedEvents.length).toBeGreaterThan(0);
  });
});
