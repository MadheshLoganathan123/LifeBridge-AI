import { BloodGroup, EmergencyCoordinationState, LocationCoordinates, UrgencyLevel } from '../../types';

export class PerceptionAgent {
  // Blood compatibility rules (Packed Red Blood Cells)
  private static readonly COMPATIBILITY_MAP: Record<BloodGroup, BloodGroup[]> = {
    'O-': ['O-'],
    'O+': ['O-', 'O+'],
    'A-': ['O-', 'A-'],
    'A+': ['O-', 'O+', 'A-', 'A+'],
    'B-': ['O-', 'B-'],
    'B+': ['O-', 'O+', 'B-', 'B+'],
    'AB-': ['O-', 'A-', 'B-', 'AB-'],
    'AB+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
  };

  public static async execute(state: EmergencyCoordinationState): Promise<EmergencyCoordinationState> {
    const startTime = Date.now();
    const req = state.request;

    // Normalize blood group
    let normalizedGroup: BloodGroup = 'O+';
    const rawGroup = (req.bloodGroup || '').toUpperCase().replace(/\s+/g, '');
    const validGroups: BloodGroup[] = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

    if (validGroups.includes(rawGroup as BloodGroup)) {
      normalizedGroup = rawGroup as BloodGroup;
    }

    const compatibleGroups = PerceptionAgent.COMPATIBILITY_MAP[normalizedGroup] || [normalizedGroup];

    // Normalize urgency
    let urgency: UrgencyLevel = 'urgent';
    let maxAllowedLatencyMinutes = 45;

    if (req.urgency === 'critical') {
      urgency = 'critical';
      maxAllowedLatencyMinutes = 20;
    } else if (req.urgency === 'standard') {
      urgency = 'standard';
      maxAllowedLatencyMinutes = 120;
    }

    // Normalize quantity
    const quantity = Math.max(1, Number(req.quantity) || 1);

    // Normalize destination coordinates
    const destinationCoordinates: LocationCoordinates = req.coordinates || {
      latitude: 19.0657,
      longitude: 72.8687,
      address: req.hospitalLocation || 'Bandra Kurla Complex, Mumbai',
      city: 'Mumbai',
    };

    state.normalizedRequirements = {
      bloodGroup: normalizedGroup,
      compatibleGroups,
      quantity,
      urgency,
      maxAllowedLatencyMinutes,
      destinationCoordinates,
    };

    state.currentPhase = 'perceive';
    state.status = 'perceived';

    const latencyMs = Date.now() - startTime;
    state.events.push({
      id: `evt-${Date.now()}-perceive`,
      runId: state.request.currentAgentRunId || 'run-init',
      requestId: state.requestId,
      phase: 'perceive',
      title: 'Emergency Parameters Normalized',
      detail: `Perceived ${quantity} unit(s) ${normalizedGroup} for ${req.hospital} (${urgency.toUpperCase()} - max ${maxAllowedLatencyMinutes}m). Compatible donor pools: [${compatibleGroups.join(', ')}].`,
      status: 'complete',
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      latencyMs,
    });

    return state;
  }
}
