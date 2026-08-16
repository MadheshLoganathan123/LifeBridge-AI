import { describe, it, expect } from 'vitest';
import { ReasoningAgent } from '../../backend/src/agents/reasoning/reasoning-agent';
import { PerceptionAgent } from '../../backend/src/agents/perception/perception-agent';
import { createInitialEmergencyState } from '../../backend/src/graph/state';
import { EmergencyRequest } from '../../backend/src/types';

describe('ReasoningAgent', () => {
  it('generates ranked candidate resources and candidate couriers from memory store', async () => {
    const request: EmergencyRequest = {
      id: 'test-req-reason',
      patientName: 'Reasoning Test Patient',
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

    let state = createInitialEmergencyState(request);
    state = await PerceptionAgent.execute(state);
    state = await ReasoningAgent.execute(state);

    expect(state.candidateResources.length).toBeGreaterThan(0);
    expect(state.candidateCouriers.length).toBeGreaterThan(0);
    expect(state.reasoningAssessment).toBeDefined();
    expect(state.reasoningAssessment?.priorityWeighting).toBeDefined();
    expect(state.status).toBe('reasoned');
  });
});
