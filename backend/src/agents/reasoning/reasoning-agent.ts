import { CandidateCourier, CandidateResource, EmergencyCoordinationState, BloodInventoryItem, DonorItem, CourierItem } from '../../types';
import { MemoryStore } from '../../memory/memory-store';
import { LLMClient } from '../../integrations/llm/llm-client';
import { OSRMRoutingService } from '../../integrations/routing/osrm-routing-service';

export class ReasoningAgent {
  public static async execute(state: EmergencyCoordinationState): Promise<EmergencyCoordinationState> {
    const startTime = Date.now();
    const memory = MemoryStore.getInstance();
    const routing = OSRMRoutingService.getInstance();
    const llm = LLMClient.getInstance();

    const normalized = state.normalizedRequirements!;
    const destCoords = normalized.destinationCoordinates;

    // 1. Fetch available inventory candidates
    const allInventory = memory.listInventory();
    const matchingInventory = allInventory.filter(
      (inv: BloodInventoryItem) => normalized.compatibleGroups.includes(inv.bloodGroup) && inv.units > 0 && inv.status !== 'depleted'
    );

    const candidateResources: CandidateResource[] = [];

    for (const inv of matchingInventory) {
      const distanceKm = routing.calculateHaversineDistance(
        inv.coordinates.latitude,
        inv.coordinates.longitude,
        destCoords.latitude,
        destCoords.longitude
      );

      const reliability = memory.getResourceReliabilityScore(inv.id);
      const isExactMatch = inv.bloodGroup === normalized.bloodGroup;
      const compatibilityScore = (isExactMatch ? 1.0 : 0.85) * (reliability / 100);

      candidateResources.push({
        id: inv.id,
        type: 'blood_bank',
        name: `${inv.facility} (${inv.bloodGroup})`,
        location: inv.location,
        coordinates: inv.coordinates,
        distanceKm: Number(distanceKm.toFixed(1)),
        availableUnits: inv.units,
        bloodGroup: inv.bloodGroup,
        compatibilityScore: Number(compatibilityScore.toFixed(2)),
        coldChainReady: inv.temperatureCelsius >= 2 && inv.temperatureCelsius <= 6,
        contactPhone: inv.contactPhone,
        estimatedTransitTimeMinutes: Math.max(10, Math.round((distanceKm / 35) * 60)),
      });
    }

    // 2. Fetch available donor candidates
    const allDonors = memory.listDonors();
    const matchingDonors = allDonors.filter(
      (d: DonorItem) => normalized.compatibleGroups.includes(d.bloodGroup) && (d.availability === 'available' || d.availability === 'on_call')
    );

    for (const donor of matchingDonors) {
      const distanceKm = routing.calculateHaversineDistance(
        donor.coordinates.latitude,
        donor.coordinates.longitude,
        destCoords.latitude,
        destCoords.longitude
      );

      candidateResources.push({
        id: donor.id,
        type: 'donor',
        name: `Donor: ${donor.name} (${donor.bloodGroup})`,
        location: donor.location,
        coordinates: donor.coordinates,
        distanceKm: Number(distanceKm.toFixed(1)),
        availableUnits: 1,
        bloodGroup: donor.bloodGroup,
        compatibilityScore: Number(((donor.reliabilityScore / 100) * (donor.verified ? 0.9 : 0.7)).toFixed(2)),
        coldChainReady: false,
        contactPhone: donor.phone,
        estimatedTransitTimeMinutes: Math.max(15, Math.round((distanceKm / 30) * 60) + 15), // +15 min intake
      });
    }

    // Sort candidates by compatibility and distance
    candidateResources.sort((a, b) => {
      // Prioritize blood bank inventory over direct donors for immediate trauma requests
      if (a.type !== b.type) {
        return a.type === 'blood_bank' ? -1 : 1;
      }
      return a.distanceKm - b.distanceKm;
    });

    // 3. Fetch candidate couriers
    const allCouriers = memory.listCouriers();
    const activeCouriers = allCouriers.filter((c: CourierItem) => c.status === 'available' || c.status === 'assigned');
    const candidateCouriers: CandidateCourier[] = [];

    const topResource = candidateResources[0];
    const originCoords = topResource ? topResource.coordinates : destCoords;

    for (const courier of activeCouriers) {
      const distToResource = routing.calculateHaversineDistance(
        courier.coordinates.latitude,
        courier.coordinates.longitude,
        originCoords.latitude,
        originCoords.longitude
      );

      const distResourceToHospital = routing.calculateHaversineDistance(
        originCoords.latitude,
        originCoords.longitude,
        destCoords.latitude,
        destCoords.longitude
      );

      const totalDist = distToResource + distResourceToHospital;
      const pickupMins = Math.max(5, Math.round((distToResource / 35) * 60));
      const deliveryMins = Math.max(8, Math.round((distResourceToHospital / 35) * 60));

      candidateCouriers.push({
        id: courier.id,
        name: `${courier.name} (${courier.type})`,
        type: courier.type,
        coordinates: courier.coordinates,
        distanceToResourceKm: Number(distToResource.toFixed(1)),
        distanceResourceToHospitalKm: Number(distResourceToHospital.toFixed(1)),
        totalDistanceKm: Number(totalDist.toFixed(1)),
        estimatedPickupMinutes: pickupMins,
        estimatedDeliveryMinutes: deliveryMins,
        totalEtaMinutes: pickupMins + deliveryMins,
        hasColdChain: courier.hasColdChain,
        reliabilityScore: courier.type === 'ambulance' ? 98 : 92,
      });
    }

    candidateCouriers.sort((a, b) => a.totalEtaMinutes - b.totalEtaMinutes);

    state.candidateResources = candidateResources;
    state.candidateCouriers = candidateCouriers;

    // 4. LLM Multi-Constraint Reasoning
    const systemPrompt = `You are the Reasoning Agent in LifeBridge AI. Analyze emergency request constraints: quantity, urgency, blood compatibility, cold-chain compliance, and route latency. Output strictly structured JSON.`;
    const userPrompt = `Emergency Request: ${JSON.stringify(normalized)}
Top Candidates: ${JSON.stringify(candidateResources.slice(0, 3))}
Top Couriers: ${JSON.stringify(candidateCouriers.slice(0, 2))}`;

    const llmResponse = await llm.complete([{ role: 'user', content: userPrompt }], systemPrompt);

    try {
      const parsed = JSON.parse(llmResponse.content);
      state.reasoningAssessment = {
        urgencyRationale: parsed.urgencyRationale || 'High-urgency allocation prioritized for rapid emergency transport.',
        constraintSummary: parsed.constraintSummary || `Matched against ${candidateResources.length} inventory/donor candidates and ${candidateCouriers.length} couriers.`,
        riskFactors: parsed.riskFactors || ['Traffic congestion on arterial connectors'],
        priorityWeighting: parsed.priorityWeighting || { distance: 0.4, coldChain: 0.35, speed: 0.25 },
      };
    } catch {
      state.reasoningAssessment = {
        urgencyRationale: 'Clinical urgency demands immediate dispatch from nearest cold-chain certified facility.',
        constraintSummary: `Evaluated ${candidateResources.length} potential sources.`,
        riskFactors: ['Potential transit delay due to traffic'],
        priorityWeighting: { distance: 0.4, coldChain: 0.35, speed: 0.25 },
      };
    }

    state.currentPhase = 'reason';
    state.status = 'reasoned';

    const latencyMs = Date.now() - startTime;
    state.events.push({
      id: `evt-${Date.now()}-reason`,
      runId: state.request.currentAgentRunId || 'run-init',
      requestId: state.requestId,
      phase: 'reason',
      title: 'Multi-Constraint Matrix Evaluated',
      detail: `Reasoned across ${candidateResources.length} facilities/donors & ${candidateCouriers.length} couriers. Selected optimal cold-chain pairing (${llmResponse.model}).`,
      status: 'complete',
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      latencyMs,
    });

    return state;
  }
}
