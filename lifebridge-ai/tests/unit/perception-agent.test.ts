import { describe, it, expect } from 'vitest';
import { PerceptionAgent } from '../../backend/src/agents/perception/perception-agent';
import { createInitialEmergencyState } from '../../backend/src/graph/state';
import { EmergencyRequest } from '../../backend/src/types';

describe('PerceptionAgent', () => {
  it('correctly normalizes standard blood groups and computes compatibility matrix', async () => {
    const request: EmergencyRequest = {
      id: 'test-req-01',
      patientName: 'Test Patient',
      hospital: "St. Mary's",
      hospitalLocation: 'Bandra, Mumbai',
      resourceType: 'blood',
      bloodGroup: 'A+',
      quantity: 3,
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

    expect(state.normalizedRequirements).toBeDefined();
    expect(state.normalizedRequirements?.bloodGroup).toBe('A+');
    // A+ can receive O-, O+, A-, A+
    expect(state.normalizedRequirements?.compatibleGroups).toContain('O-');
    expect(state.normalizedRequirements?.compatibleGroups).toContain('A+');
    expect(state.normalizedRequirements?.quantity).toBe(3);
    expect(state.normalizedRequirements?.urgency).toBe('critical');
    expect(state.normalizedRequirements?.maxAllowedLatencyMinutes).toBe(20);
    expect(state.status).toBe('perceived');
  });

  it('handles universal donor O- requests strictly', async () => {
    const request: EmergencyRequest = {
      id: 'test-req-02',
      patientName: 'Trauma Case O-Neg',
      hospital: 'Kokilaben Hospital',
      hospitalLocation: 'Andheri, Mumbai',
      resourceType: 'blood',
      bloodGroup: 'O-',
      quantity: 2,
      urgency: 'urgent',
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

    // O- can only receive O-
    expect(state.normalizedRequirements?.compatibleGroups).toEqual(['O-']);
  });
});
