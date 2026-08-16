import { describe, it, expect } from 'vitest';
import { RecoveryAgent } from '../../backend/src/agents/recovery/recovery-agent';
import { createInitialEmergencyState } from '../../backend/src/graph/state';
import { EmergencyRequest } from '../../backend/src/types';

describe('RecoveryAgent', () => {
  it('switches to standby alternate resource and records attempt', async () => {
    const request: EmergencyRequest = {
      id: 'test-req-rec',
      patientName: 'Recovery Test Patient',
      hospital: "St. Mary's",
      hospitalLocation: 'Bandra, Mumbai',
      resourceType: 'blood',
      bloodGroup: 'O+',
      quantity: 2,
      urgency: 'critical',
      status: 'analyzing',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      matchSummary: '',
      selectedResource: 'Initial Failed Bank',
      selectedResourceId: 'failed-id',
      etaMinutes: 20,
      confidence: 0.9,
      recoveryCount: 0,
      maxRetries: 3,
    };

    let state = createInitialEmergencyState(request);
    state.plan = {
      planId: 'plan-1',
      requestId: request.id,
      selectedResource: {
        id: 'initial-id',
        type: 'blood_bank',
        name: 'Initial Blood Bank',
        location: 'Location 1',
        coordinates: { latitude: 19.1, longitude: 72.8, address: 'Loc 1' },
        distanceKm: 5,
        availableUnits: 10,
        bloodGroup: 'O+',
        compatibilityScore: 1,
        coldChainReady: true,
        contactPhone: '123',
        estimatedTransitTimeMinutes: 15,
      },
      selectedCourier: {
        id: 'c-1',
        name: 'Courier 1',
        type: 'ambulance',
        coordinates: { latitude: 19.1, longitude: 72.8, address: 'Loc 1' },
        distanceToResourceKm: 2,
        distanceResourceToHospitalKm: 5,
        totalDistanceKm: 7,
        estimatedPickupMinutes: 5,
        estimatedDeliveryMinutes: 15,
        totalEtaMinutes: 20,
        hasColdChain: true,
        reliabilityScore: 95,
      },
      alternateResources: [
        {
          id: 'alt-id-2',
          type: 'blood_bank',
          name: 'Standby Blood Bank 2',
          location: 'Location 2',
          coordinates: { latitude: 19.12, longitude: 72.85, address: 'Loc 2' },
          distanceKm: 8,
          availableUnits: 6,
          bloodGroup: 'O+',
          compatibilityScore: 1,
          coldChainReady: true,
          contactPhone: '456',
          estimatedTransitTimeMinutes: 22,
        },
      ],
      alternateCouriers: [],
      route: {
        origin: 'Initial',
        destination: 'Hospital',
        distanceKm: 5,
        durationMinutes: 15,
        provider: 'OSRM',
        waypoints: [],
      },
      totalEstimatedTimeMinutes: 20,
      confidenceScore: 0.95,
      rationale: 'Primary route',
      stepSequence: [],
      createdAt: new Date().toISOString(),
    };

    state = await RecoveryAgent.execute(state);

    expect(state.recoveryAttempts.length).toBe(1);
    expect(state.recoveryAttempts[0].strategy).toBe('alternate_inventory');
    expect(state.plan.selectedResource.name).toBe('Standby Blood Bank 2');
    expect(state.status).toBe('recovered');
    expect(state.escalationRequired).toBe(false);
  });

  it('strictly terminates and escalates to human dispatcher when maxRecoveryLimit is reached', async () => {
    const request: EmergencyRequest = {
      id: 'test-req-exhausted',
      patientName: 'Exhausted Patient',
      hospital: "St. Mary's",
      hospitalLocation: 'Bandra, Mumbai',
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
      recoveryCount: 3,
      maxRetries: 3,
    };

    let state = createInitialEmergencyState(request);
    state.maxRecoveryLimit = 3;
    // Simulate 3 prior recovery attempts
    state.recoveryAttempts = [
      { attemptNumber: 1, reason: 'r1', timestamp: '', strategy: 'alternate_inventory', status: 'attempting', notes: '' },
      { attemptNumber: 2, reason: 'r2', timestamp: '', strategy: 'alternate_courier', status: 'attempting', notes: '' },
      { attemptNumber: 3, reason: 'r3', timestamp: '', strategy: 'alternate_inventory', status: 'attempting', notes: '' },
    ];

    state = await RecoveryAgent.execute(state);

    expect(state.escalationRequired).toBe(true);
    expect(state.status).toBe('escalated');
    expect(state.escalationReason).toContain('Autonomous recovery exhausted');
  });
});
