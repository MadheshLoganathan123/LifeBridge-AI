import { describe, it, expect } from 'vitest';
import { PlanningAgent } from '../../backend/src/agents/planning/planning-agent';
import { ReasoningAgent } from '../../backend/src/agents/reasoning/reasoning-agent';
import { PerceptionAgent } from '../../backend/src/agents/perception/perception-agent';
import { createInitialEmergencyState } from '../../backend/src/graph/state';
import { EmergencyRequest } from '../../backend/src/types';

describe('PlanningAgent', () => {
  it('constructs multi-leg route and ordered execution sequence', async () => {
    const request: EmergencyRequest = {
      id: 'test-req-plan',
      patientName: 'Planning Test Patient',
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
    state = await PlanningAgent.execute(state);

    expect(state.plan).toBeDefined();
    expect(state.plan?.selectedResource).toBeDefined();
    expect(state.plan?.selectedCourier).toBeDefined();
    expect(state.plan?.stepSequence.length).toBeGreaterThanOrEqual(3);
    expect(state.status).toBe('planned');
  });
});
