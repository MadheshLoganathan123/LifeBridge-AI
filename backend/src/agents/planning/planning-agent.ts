import { CoordinationPlan, EmergencyCoordinationState } from '../../types';
import { LLMClient } from '../../integrations/llm/llm-client';
import { OSRMRoutingService } from '../../integrations/routing/osrm-routing-service';

export class PlanningAgent {
  public static async execute(state: EmergencyCoordinationState): Promise<EmergencyCoordinationState> {
    const startTime = Date.now();
    const routing = OSRMRoutingService.getInstance();
    const llm = LLMClient.getInstance();

    if (!state.candidateResources || state.candidateResources.length === 0) {
      state.escalationRequired = true;
      state.escalationReason = 'No compatible blood inventory or active donors found within response radius.';
      state.status = 'escalated';
      return state;
    }

    const selectedResource = state.candidateResources[0];
    const alternateResources = state.candidateResources.slice(1, 4);

    const selectedCourier =
      state.candidateCouriers && state.candidateCouriers.length > 0
        ? state.candidateCouriers[0]
        : {
            id: 'log-default',
            name: 'Emergency Medical Courier 01',
            type: 'medical_courier' as const,
            coordinates: selectedResource.coordinates,
            distanceToResourceKm: 0,
            distanceResourceToHospitalKm: selectedResource.distanceKm,
            totalDistanceKm: selectedResource.distanceKm,
            estimatedPickupMinutes: 5,
            estimatedDeliveryMinutes: selectedResource.estimatedTransitTimeMinutes,
            totalEtaMinutes: selectedResource.estimatedTransitTimeMinutes + 5,
            hasColdChain: true,
            reliabilityScore: 90,
          };

    const alternateCouriers = state.candidateCouriers ? state.candidateCouriers.slice(1, 3) : [];

    // Calculate routing
    const route = await routing.calculateRoute(
      selectedResource.coordinates,
      state.normalizedRequirements!.destinationCoordinates,
      selectedResource.name,
      state.request.hospital
    );

    // Call LLM for plan synthesis & step sequence
    const systemPrompt = `You are the Planning Agent in LifeBridge AI. Create an exact, ordered dispatch and delivery plan for emergency medical logistics. Output strictly JSON.`;
    const userPrompt = `Selected Resource: ${selectedResource.name} at ${selectedResource.location}
Selected Courier: ${selectedCourier.name}
Destination: ${state.request.hospital} (${state.request.hospitalLocation})
Route Distance: ${route.distanceKm} km, Duration: ${route.durationMinutes} min`;

    const llmResponse = await llm.complete([{ role: 'user', content: userPrompt }], systemPrompt);

    let planRationale = 'Fastest cold-chain certified route via urban arterial corridor with continuous telemetry.';
    let confidenceScore = 0.95;
    let stepSequence = [
      `1. Reserve ${state.normalizedRequirements!.quantity} units ${selectedResource.bloodGroup} at ${selectedResource.name}`,
      `2. Dispatch ${selectedCourier.name} to pickup at ${selectedResource.location}`,
      `3. Verify biological cold-chain seal and temperature logs (2°C - 6°C)`,
      `4. In-transit emergency transport to ${state.request.hospital}`,
      `5. Hospital receiving dock verification and barcode handoff`,
    ];

    try {
      const parsed = JSON.parse(llmResponse.content);
      if (parsed.rationale) planRationale = parsed.rationale;
      if (parsed.confidenceScore) confidenceScore = Number(parsed.confidenceScore);
      if (Array.isArray(parsed.stepSequence) && parsed.stepSequence.length > 0) {
        stepSequence = parsed.stepSequence;
      }
    } catch {
      // Use defaults
    }

    const plan: CoordinationPlan = {
      planId: `plan-${Date.now()}`,
      requestId: state.requestId,
      selectedResource,
      selectedCourier,
      alternateResources,
      alternateCouriers,
      route,
      totalEstimatedTimeMinutes: route.durationMinutes + selectedCourier.estimatedPickupMinutes,
      confidenceScore,
      rationale: planRationale,
      stepSequence,
      createdAt: new Date().toISOString(),
    };

    state.plan = plan;
    state.currentPhase = 'plan';
    state.status = 'planned';

    // Update request projection
    state.request.selectedResource = selectedResource.name;
    state.request.selectedResourceId = selectedResource.id;
    state.request.assignedCourierId = selectedCourier.id;
    state.request.assignedCourierName = selectedCourier.name;
    state.request.etaMinutes = plan.totalEstimatedTimeMinutes;
    state.request.confidence = confidenceScore;
    state.request.matchSummary = `${state.normalizedRequirements!.quantity} ${selectedResource.bloodGroup} units matched at ${selectedResource.name} · ETA ${plan.totalEstimatedTimeMinutes} min via ${selectedCourier.name}`;

    const latencyMs = Date.now() - startTime;
    state.events.push({
      id: `evt-${Date.now()}-plan`,
      runId: state.request.currentAgentRunId || 'run-init',
      requestId: state.requestId,
      phase: 'plan',
      title: 'Coordination Plan Synthesized',
      detail: `Synthesized logistics corridor: ${selectedResource.name} → ${selectedCourier.name} → ${state.request.hospital}. ETA ${plan.totalEstimatedTimeMinutes}m (${route.provider}).`,
      status: 'complete',
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      latencyMs,
    });

    return state;
  }
}
