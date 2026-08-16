import { EmergencyCoordinationState, EmergencyRequest } from '../types';

export function createInitialEmergencyState(request: EmergencyRequest, runId?: string): EmergencyCoordinationState {
  const effectiveRunId = runId || `run-${Date.now()}`;
  const requestCopy: EmergencyRequest = {
    ...request,
    currentAgentRunId: effectiveRunId,
  };

  return {
    requestId: request.id,
    request: requestCopy,
    candidateResources: [],
    candidateCouriers: [],
    actions: [],
    recoveryAttempts: [],
    maxRecoveryLimit: request.maxRetries || 3,
    isRecovering: false,
    currentPhase: 'perceive',
    status: 'analyzing',
    events: [],
    escalationRequired: false,
  };
}
