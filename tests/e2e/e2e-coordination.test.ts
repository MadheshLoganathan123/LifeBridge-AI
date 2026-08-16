import { describe, it, expect } from 'vitest';
import { LangGraphCoordinator } from '../../backend/src/graph/langgraph-coordinator';
import { MemoryStore } from '../../backend/src/memory/memory-store';
import { EmergencyRequest } from '../../backend/src/types';

describe('E2E Autonomous Emergency Coordination', () => {
  it('handles complete real-world trauma scenario with route scoring and cold-chain confirmation', async () => {
    const memory = MemoryStore.getInstance();
    const coordinator = LangGraphCoordinator.getInstance();

    const emergencyCase: EmergencyRequest = {
      id: `e2e-${Date.now()}`,
      patientName: 'E2E Critical Trauma Patient',
      hospital: 'Kokilaben Dhirubhai Ambani Hospital',
      hospitalLocation: 'Andheri West, Mumbai',
      resourceType: 'blood',
      bloodGroup: 'AB-',
      quantity: 1,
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

    memory.saveRequest(emergencyCase);

    const finalState = await coordinator.runWorkflow(emergencyCase);

    expect(finalState.status).toBe('confirmed');
    expect(finalState.request.selectedResource).toBeTruthy();
    expect(finalState.request.assignedCourierName).toBeTruthy();
    expect(finalState.actions.length).toBeGreaterThanOrEqual(2);
    expect(finalState.verificationResult?.coldChainCompliant).toBe(true);
  });
});
