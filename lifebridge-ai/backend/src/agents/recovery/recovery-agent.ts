import { EmergencyCoordinationState, RecoveryAttempt } from '../../types';
import { MessagingService } from '../../integrations/messaging/sms-whatsapp-service';

export class RecoveryAgent {
  public static async execute(state: EmergencyCoordinationState): Promise<EmergencyCoordinationState> {
    const startTime = Date.now();
    const messaging = MessagingService.getInstance();

    const currentAttemptIndex = state.recoveryAttempts.length + 1;
    const maxLimit = state.maxRecoveryLimit || 3;

    // Check if recovery is exhausted
    if (currentAttemptIndex > maxLimit) {
      state.escalationRequired = true;
      state.escalationReason = `Autonomous recovery exhausted (${maxLimit} attempts failed). Human dispatcher intervention required immediately.`;
      state.status = 'escalated';
      state.currentPhase = 'escalate';

      await messaging.sendAlert({
        to: '+91-99999-00000',
        recipientName: 'Regional Emergency Dispatcher',
        channel: 'sms',
        template: 'dispatcher_escalation',
        variables: {
          requestId: state.requestId,
          hospital: state.request.hospital,
          bloodGroup: state.normalizedRequirements?.bloodGroup || state.request.bloodGroup,
          attempts: maxLimit,
        },
      });

      state.events.push({
        id: `evt-${Date.now()}-escalate`,
        runId: state.request.currentAgentRunId || 'run-init',
        requestId: state.requestId,
        phase: 'escalate',
        title: 'Emergency Lane Escalated to Human Dispatcher',
        detail: `Recovery retries exhausted (${maxLimit}/${maxLimit}). Escalated to central hospital coordinator with full audit log.`,
        status: 'warning',
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        latencyMs: Date.now() - startTime,
      });

      return state;
    }

    // Determine recovery strategy based on candidate availability
    let strategy: RecoveryAttempt['strategy'] = 'alternate_inventory';
    let notes = '';

    // If alternate inventory candidates exist, shift to next candidate
    if (state.plan?.alternateResources && state.plan.alternateResources.length > 0) {
      const nextResource = state.plan.alternateResources[0];
      state.plan.selectedResource = nextResource;
      state.plan.alternateResources = state.plan.alternateResources.slice(1);
      strategy = nextResource.type === 'donor' ? 'switch_to_donor_pool' : 'alternate_inventory';
      notes = `Switched primary allocation to ${nextResource.name} at ${nextResource.location}.`;
    } else if (state.plan?.alternateCouriers && state.plan.alternateCouriers.length > 0) {
      const nextCourier = state.plan.alternateCouriers[0];
      state.plan.selectedCourier = nextCourier;
      state.plan.alternateCouriers = state.plan.alternateCouriers.slice(1);
      strategy = 'alternate_courier';
      notes = `Switched primary carrier to ${nextCourier.name}.`;
    } else {
      // No alternate candidates available
      state.escalationRequired = true;
      state.escalationReason = 'No alternate resources or couriers available in standby pool.';
      state.status = 'escalated';
      state.currentPhase = 'escalate';

      state.events.push({
        id: `evt-${Date.now()}-escalate-no-alternates`,
        runId: state.request.currentAgentRunId || 'run-init',
        requestId: state.requestId,
        phase: 'escalate',
        title: 'No Standby Alternates Available',
        detail: 'Exhausted candidate pool. Escalated to central coordinator for manual resource requisition.',
        status: 'warning',
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        latencyMs: Date.now() - startTime,
      });

      return state;
    }

    const attempt: RecoveryAttempt = {
      attemptNumber: currentAttemptIndex,
      failedResourceId: state.request.selectedResourceId,
      failedCourierId: state.request.assignedCourierId,
      reason: state.verificationResult?.reasons.join('; ') || 'Resource or courier telemetry verification timeout',
      timestamp: new Date().toISOString(),
      strategy,
      status: 'attempting',
      notes,
    };

    state.recoveryAttempts.push(attempt);
    state.isRecovering = true;
    state.currentPhase = 'recover';
    state.status = 'recovered';
    state.request.recoveryCount = currentAttemptIndex;
    state.request.selectedResource = state.plan.selectedResource.name;
    state.request.selectedResourceId = state.plan.selectedResource.id;
    state.request.matchSummary = `Recovered via attempt #${currentAttemptIndex}: ${notes}`;

    const latencyMs = Date.now() - startTime;
    state.events.push({
      id: `evt-${Date.now()}-recover`,
      runId: state.request.currentAgentRunId || 'run-init',
      requestId: state.requestId,
      phase: 'recover',
      title: `Autonomous Recovery Attempt #${currentAttemptIndex}`,
      detail: `${notes} Rerouting action pipeline without full restart.`,
      status: 'complete',
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      latencyMs,
    });

    return state;
  }
}
