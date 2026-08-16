export type BloodGroup = 'O+' | 'O-' | 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-';

export type UrgencyLevel = 'critical' | 'urgent' | 'standard';

export type EmergencyStatus =
  | 'analyzing'
  | 'perceived'
  | 'reasoned'
  | 'planned'
  | 'action_in_progress'
  | 'verifying'
  | 'confirmed'
  | 'recovered'
  | 'escalated'
  | 'completed'
  | 'failed';

export type AgentPhase = 'perceive' | 'reason' | 'plan' | 'act' | 'verify' | 'recover' | 'escalate';

export interface LocationCoordinates {
  latitude: number;
  longitude: number;
  address: string;
  city?: string;
  postalCode?: string;
}

export interface BloodInventoryItem {
  id: string;
  bloodBankId: string;
  facility: string;
  bloodGroup: BloodGroup;
  component: 'Packed Red Blood Cells' | 'Whole Blood' | 'Platelets' | 'Fresh Frozen Plasma' | 'Cryoprecipitate';
  units: number;
  location: string;
  coordinates: LocationCoordinates;
  expiryDate: string;
  temperatureCelsius: number;
  status: 'available' | 'reserved' | 'expiring' | 'depleted';
  verifiedAt: string;
  contactPhone: string;
}

export interface DonorItem {
  id: string;
  name: string;
  bloodGroup: BloodGroup;
  location: string;
  coordinates: LocationCoordinates;
  distanceKm: number;
  lastActive: string;
  availability: 'available' | 'on_call' | 'unavailable' | 'donating';
  verified: boolean;
  phone: string;
  lastDonationDate?: string;
  reliabilityScore: number; // 0 - 100
}

export interface CourierItem {
  id: string;
  name: string;
  type: 'ambulance' | 'medical_courier' | 'drone' | 'hospital_van';
  status: 'available' | 'assigned' | 'in_transit' | 'offline';
  location: string;
  coordinates: LocationCoordinates;
  etaMinutes: number;
  capacity: string;
  hasColdChain: boolean;
  tempControlled: boolean;
  contactPhone: string;
  driverName?: string;
  vehiclePlate?: string;
}

export interface EmergencyRequestInput {
  patientName: string;
  hospital: string;
  hospitalLocation: string;
  coordinates?: LocationCoordinates;
  resourceType: 'blood' | 'medicine';
  bloodGroup: BloodGroup | string;
  quantity: number;
  urgency: UrgencyLevel;
  medicine?: string | null;
  clinicalNotes?: string;
  contactDoctor?: string;
  contactPhone?: string;
}

export interface EmergencyRequest extends EmergencyRequestInput {
  id: string;
  status: EmergencyStatus;
  createdAt: string;
  updatedAt: string;
  matchSummary: string;
  selectedResource: string;
  selectedResourceId?: string;
  assignedCourierId?: string;
  assignedCourierName?: string;
  etaMinutes: number;
  confidence: number;
  recoveryCount: number;
  maxRetries: number;
  currentAgentRunId?: string;
}

export interface AgentEvent {
  id: string;
  runId: string;
  requestId: string;
  phase: AgentPhase;
  title: string;
  detail: string;
  status: 'complete' | 'active' | 'pending' | 'warning' | 'failed';
  timestamp: string;
  latencyMs?: number;
  metadata?: Record<string, unknown>;
}

export interface CandidateResource {
  id: string;
  type: 'blood_bank' | 'donor';
  name: string;
  location: string;
  coordinates: LocationCoordinates;
  distanceKm: number;
  availableUnits: number;
  bloodGroup: BloodGroup;
  compatibilityScore: number; // 0 to 1
  coldChainReady: boolean;
  contactPhone: string;
  estimatedTransitTimeMinutes: number;
}

export interface CandidateCourier {
  id: string;
  name: string;
  type: 'ambulance' | 'medical_courier' | 'drone' | 'hospital_van';
  coordinates: LocationCoordinates;
  distanceToResourceKm: number;
  distanceResourceToHospitalKm: number;
  totalDistanceKm: number;
  estimatedPickupMinutes: number;
  estimatedDeliveryMinutes: number;
  totalEtaMinutes: number;
  hasColdChain: boolean;
  reliabilityScore: number;
}

export interface CoordinationPlan {
  planId: string;
  requestId: string;
  selectedResource: CandidateResource;
  selectedCourier: CandidateCourier;
  alternateResources: CandidateResource[];
  alternateCouriers: CandidateCourier[];
  route: {
    origin: string;
    destination: string;
    distanceKm: number;
    durationMinutes: number;
    provider: string;
    waypoints: string[];
    polyline?: string;
  };
  totalEstimatedTimeMinutes: number;
  confidenceScore: number;
  rationale: string;
  stepSequence: string[];
  createdAt: string;
}

export interface ExecutionAction {
  actionId: string;
  type: 'reserve_inventory' | 'dispatch_donor_alert' | 'assign_courier' | 'notify_hospital' | 'notify_dispatcher';
  targetEntityId: string;
  targetEntityName: string;
  payload: Record<string, unknown>;
  status: 'pending' | 'dispatched' | 'confirmed' | 'failed' | 'timeout';
  dispatchedAt: string;
  completedAt?: string;
  error?: string;
}

export interface VerificationResult {
  verified: boolean;
  inventoryReserved: boolean;
  courierDispatched: boolean;
  coldChainCompliant: boolean;
  hospitalAcknowledged: boolean;
  reasons: string[];
  checkedAt: string;
  requiresRecovery: boolean;
}

export interface RecoveryAttempt {
  attemptNumber: number;
  failedResourceId?: string;
  failedCourierId?: string;
  reason: string;
  timestamp: string;
  strategy: 'alternate_inventory' | 'switch_to_donor_pool' | 'alternate_courier' | 'reroute' | 'human_escalation';
  status: 'attempting' | 'succeeded' | 'exhausted';
  notes: string;
}

export interface EmergencyCoordinationState {
  // Input
  requestId: string;
  request: EmergencyRequest;

  // Normalized perception
  normalizedRequirements?: {
    bloodGroup: BloodGroup;
    compatibleGroups: BloodGroup[];
    quantity: number;
    urgency: UrgencyLevel;
    maxAllowedLatencyMinutes: number;
    destinationCoordinates: LocationCoordinates;
  };

  // Candidate generation
  candidateResources: CandidateResource[];
  candidateCouriers: CandidateCourier[];

  // Reasoning & Planning
  reasoningAssessment?: {
    urgencyRationale: string;
    constraintSummary: string;
    riskFactors: string[];
    priorityWeighting: { distance: number; coldChain: number; speed: number };
  };
  plan?: CoordinationPlan;

  // Action
  actions: ExecutionAction[];

  // Verification
  verificationResult?: VerificationResult;

  // Recovery
  recoveryAttempts: RecoveryAttempt[];
  maxRecoveryLimit: number;
  isRecovering: boolean;

  // Workflow tracking
  currentPhase: AgentPhase;
  status: EmergencyStatus;
  events: AgentEvent[];
  error?: string;
  escalationRequired: boolean;
  escalationReason?: string;
  completedAt?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'dispatcher' | 'hospital_staff' | 'blood_bank_coordinator' | 'courier_driver' | 'admin';
  organization: string;
  token?: string;
}

export interface DashboardStats {
  activeEmergencies: number;
  availableUnits: number;
  availableDonors: number;
  activeDeliveries: number;
  averageEtaMinutes: number;
  agentStatus: string;
  recoveryCount: number;
  autonomousResolutionRate: number;
}
