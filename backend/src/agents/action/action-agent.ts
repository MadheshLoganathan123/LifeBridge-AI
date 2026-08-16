import { EmergencyCoordinationState, ExecutionAction } from '../../types';
import { MemoryStore } from '../../memory/memory-store';
import { MessagingService } from '../../integrations/messaging/sms-whatsapp-service';

export class ActionAgent {
  public static async execute(state: EmergencyCoordinationState): Promise<EmergencyCoordinationState> {
    const startTime = Date.now();
    const memory = MemoryStore.getInstance();
    const messaging = MessagingService.getInstance();
    const plan = state.plan;

    if (!plan) {
      state.escalationRequired = true;
      state.escalationReason = 'Action agent received un-synthesized plan.';
      state.status = 'failed';
      return state;
    }

    const actions: ExecutionAction[] = [];

    // 1. Action: Reserve Resource
    const resource = plan.selectedResource;
    let resourceActionStatus: ExecutionAction['status'] = 'confirmed';

    if (resource.type === 'blood_bank') {
      const unitsToReserve = state.normalizedRequirements?.quantity || 1;
      const updated = memory.updateInventoryUnits(resource.id, -unitsToReserve);
      if (!updated) {
        resourceActionStatus = 'failed';
      }
    } else {
      memory.updateDonorAvailability(resource.id, 'donating');
      await messaging.sendAlert({
        to: resource.contactPhone,
        recipientName: resource.name,
        channel: 'whatsapp',
        template: 'emergency_donor_alert',
        variables: {
          hospital: state.request.hospital,
          bloodGroup: resource.bloodGroup,
          units: 1,
        },
      });
    }

    actions.push({
      actionId: `act-${Date.now()}-res`,
      type: resource.type === 'blood_bank' ? 'reserve_inventory' : 'dispatch_donor_alert',
      targetEntityId: resource.id,
      targetEntityName: resource.name,
      payload: {
        bloodGroup: resource.bloodGroup,
        units: state.normalizedRequirements?.quantity || 1,
        hospital: state.request.hospital,
      },
      status: resourceActionStatus,
      dispatchedAt: new Date().toISOString(),
      completedAt: resourceActionStatus === 'confirmed' ? new Date().toISOString() : undefined,
    });

    // 2. Action: Assign Courier
    const courier = plan.selectedCourier;
    let courierActionStatus: ExecutionAction['status'] = 'confirmed';
    memory.updateCourierStatus(courier.id, 'assigned');

    await messaging.sendAlert({
      to: '+91-99887-11001',
      recipientName: courier.name,
      channel: 'sms',
      template: 'courier_dispatch',
      variables: {
        origin: resource.location,
        destination: state.request.hospital,
        etaMinutes: plan.totalEstimatedTimeMinutes,
      },
    });

    actions.push({
      actionId: `act-${Date.now()}-courier`,
      type: 'assign_courier',
      targetEntityId: courier.id,
      targetEntityName: courier.name,
      payload: {
        origin: resource.location,
        destination: state.request.hospital,
        distanceKm: plan.route.distanceKm,
        etaMinutes: plan.totalEstimatedTimeMinutes,
        hasColdChain: courier.hasColdChain,
      },
      status: courierActionStatus,
      dispatchedAt: new Date().toISOString(),
      completedAt: courierActionStatus === 'confirmed' ? new Date().toISOString() : undefined,
    });

    // 3. Action: Notify Hospital Trauma Coordinator
    await messaging.sendAlert({
      to: state.request.contactPhone || '+91-22-6800-9999',
      recipientName: state.request.hospital,
      channel: 'sms',
      template: 'hospital_eta_update',
      variables: {
        patient: state.request.patientName,
        resource: resource.name,
        etaMinutes: plan.totalEstimatedTimeMinutes,
      },
    });

    actions.push({
      actionId: `act-${Date.now()}-hosp`,
      type: 'notify_hospital',
      targetEntityId: 'hospital-primary',
      targetEntityName: state.request.hospital,
      payload: {
        patientName: state.request.patientName,
        etaMinutes: plan.totalEstimatedTimeMinutes,
        courier: courier.name,
      },
      status: 'confirmed',
      dispatchedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
    });

    state.actions = actions;
    state.currentPhase = 'act';
    state.status = 'action_in_progress';

    const latencyMs = Date.now() - startTime;
    state.events.push({
      id: `evt-${Date.now()}-act`,
      runId: state.request.currentAgentRunId || 'run-init',
      requestId: state.requestId,
      phase: 'act',
      title: 'Coordination Actions Executed',
      detail: `Secured units at ${resource.name}; Assigned ${courier.name}; Broadcasted live tracking link to ${state.request.hospital}.`,
      status: 'complete',
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      latencyMs,
    });

    return state;
  }
}
