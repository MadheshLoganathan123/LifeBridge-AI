import { describe, it, expect } from 'vitest';
import { VerificationAgent } from '../../backend/src/agents/verification/verification-agent';
import { createInitialEmergencyState } from '../../backend/src/graph/state';
import { EmergencyRequest } from '../../backend/src/types';

describe('VerificationAgent', () => {
  it('confirms state when all actions succeed with valid cold-chain parameters', async () => {
    const request: EmergencyRequest = {
      id: 'test-req-verify',
      patientName: 'Verification Test Patient',
      hospital: "St. Mary's Medical Centre",
      hospitalLocation: 'Bandra, Mumbai',
      resourceType: 'blood',
      bloodGroup: 'O+',
      quantity: 2,
      urgency: 'critical',
      status: 'analyzing',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      matchSummary: '',
      selectedResource: 'Apollo Blood Bank',
      selectedResourceId: 'inv-001',
      etaMinutes: 20,
      confidence: 0.95,
      recoveryCount: 0,
      maxRetries: 3,
    };

    let state = createInitialEmergencyState(request);
    state.actions = [
      {
        actionId: 'act-1',
        type: 'reserve_inventory',
        targetEntityId: 'inv-001',
        targetEntityName: 'Apollo Blood Bank',
        payload: {},
        status: 'confirmed',
        dispatchedAt: new Date().toISOString(),
      },
      {
        actionId: 'act-2',
        type: 'assign_courier',
        targetEntityId: 'log-001',
        targetEntityName: 'Rapid Response 07',
        payload: {},
        status: 'confirmed',
        dispatchedAt: new Date().toISOString(),
      },
    ];

    state.plan = {
      planId: 'plan-1',
      requestId: request.id,
      selectedResource: {
        id: 'inv-001',
        type: 'blood_bank',
        name: 'Apollo Blood Bank',
        location: 'Andheri',
        coordinates: { latitude: 19.1, longitude: 72.8, address: 'Andheri' },
        distanceKm: 5,
        availableUnits: 10,
        bloodGroup: 'O+',
        compatibilityScore: 1,
        coldChainReady: true,
        contactPhone: '123',
        estimatedTransitTimeMinutes: 15,
      },
      selectedCourier: {
        id: 'log-001',
        name: 'Rapid Response 07',
        type: 'ambulance',
        coordinates: { latitude: 19.1, longitude: 72.8, address: 'Andheri' },
        distanceToResourceKm: 1,
        distanceResourceToHospitalKm: 5,
        totalDistanceKm: 6,
        estimatedPickupMinutes: 5,
        estimatedDeliveryMinutes: 15,
        totalEtaMinutes: 20,
        hasColdChain: true,
        reliabilityScore: 98,
      },
      alternateResources: [],
      alternateCouriers: [],
      route: {
        origin: 'Apollo',
        destination: "St. Mary's",
        distanceKm: 5,
        durationMinutes: 15,
        provider: 'OSRM',
        waypoints: [],
      },
      totalEstimatedTimeMinutes: 20,
      confidenceScore: 0.95,
      rationale: 'Fast route',
      stepSequence: [],
      createdAt: new Date().toISOString(),
    };

    state = await VerificationAgent.execute(state);

    expect(state.verificationResult?.verified).toBe(true);
    expect(state.status).toBe('confirmed');
  });
});
