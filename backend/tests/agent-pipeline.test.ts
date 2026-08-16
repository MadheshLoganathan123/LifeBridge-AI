import { describe, it, expect } from 'vitest';
import { LangGraphCoordinator } from '../src/graph/langgraph-coordinator';
import { MemoryStore } from '../src/memory/memory-store';
import { EmergencyRequest } from '../src/types';

describe('Backend Agent Pipeline Test Suite', () => {
  it('executes full pipeline autonomously within latency budget', async () => {
    const coordinator = LangGraphCoordinator.getInstance();
    const memory = MemoryStore.getInstance();

    const request: EmergencyRequest = {
      id: `pipe-test-${Date.now()}`,
      patientName: 'Backend Pipeline Test Case',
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

    memory.saveRequest(request);

    const start = Date.now();
    const result = await coordinator.runWorkflow(request);
    const totalLatency = Date.now() - start;

    expect(result.status).toBe('confirmed');
    expect(result.plan).toBeDefined();
    expect(totalLatency).toBeLessThan(3000); // designed latency target
  });
});
