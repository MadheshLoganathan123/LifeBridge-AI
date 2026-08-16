export interface Emergency {
  id: string;
  patientName: string;
  resourceType: 'blood' | 'medicine';
  bloodGroup: string;
  quantity: number;
  urgency: 'critical' | 'urgent' | 'standard';
  hospital: string;
  hospitalLocation: string;
  medicine: string | null;
  status: 'analyzing' | 'matched' | 'dispatched' | 'monitoring' | 'recovered' | 'completed' | 'escalated' | 'confirmed';
  createdAt: string;
  updatedAt?: string;
  matchSummary: string;
  selectedResource: string;
  selectedResourceId?: string;
  assignedCourierId?: string;
  assignedCourierName?: string;
  etaMinutes: number;
  confidence: number;
  recoveryCount?: number;
}

export interface AgentEvent {
  id: string;
  runId?: string;
  requestId?: string;
  phase: 'perceive' | 'reason' | 'plan' | 'act' | 'monitor' | 'verify' | 'recover' | 'escalate';
  title: string;
  detail: string;
  status: 'complete' | 'active' | 'pending' | 'warning' | 'failed';
  timestamp: string;
  latencyMs?: number;
}

export interface DashboardStats {
  activeEmergencies: number;
  availableUnits: number;
  availableDonors: number;
  activeDeliveries: number;
  averageEtaMinutes: number;
  agentStatus: string;
  recoveryCount: number;
  autonomousResolutionRate?: number;
}

export interface BloodInventoryItem {
  id: string;
  bloodBankId?: string;
  facility: string;
  bloodGroup: string;
  component: string;
  units: number;
  location: string;
  expiry: string;
  temperatureCelsius?: number;
  status: 'available' | 'expiring' | 'depleted' | 'reserved';
}

export interface DonorItem {
  id: string;
  name: string;
  bloodGroup: string;
  location: string;
  distanceKm: number;
  lastActive: string;
  availability: 'available' | 'on_call' | 'unavailable' | 'donating';
  verified: boolean;
  phone?: string;
  reliabilityScore?: number;
}

export interface CourierItem {
  id: string;
  name: string;
  type: 'ambulance' | 'courier' | 'drone' | 'hospital_van';
  status: 'available' | 'assigned' | 'in_transit' | 'offline';
  location: string;
  etaMinutes: number;
  capacity: string;
  hasColdChain?: boolean;
}

export interface RouteResult {
  origin: string;
  destination: string;
  distanceKm: number;
  durationMinutes: number;
  provider: string;
  routeStatus: string;
  checkpoints?: string[];
  waypoints?: string[];
}

const API_BASE = '/api';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer demo-token',
      ...options?.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error?.message || err.error || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getDashboardStats: () => fetchJson<DashboardStats>('/dashboard/stats'),
  listEmergencyRequests: () => fetchJson<Emergency[]>('/emergency-requests'),
  getEmergencyRequest: (id: string) => fetchJson<Emergency>(`/emergency-requests/${id}`),
  createEmergencyRequest: (data: Partial<Emergency>) =>
    fetchJson<Emergency>('/emergency-requests', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  recoverEmergencyRequest: (id: string, reason?: string) =>
    fetchJson<{ request: Emergency; message: string; recovered: boolean; previousResource: string; newResource: string }>(
      `/emergency-requests/${id}/recover`,
      {
        method: 'POST',
        body: JSON.stringify({ reason }),
      }
    ),
  listAgentEvents: (requestId: string) => fetchJson<AgentEvent[]>(`/agent/runs/${requestId}/events`),
  listBloodInventory: () => fetchJson<BloodInventoryItem[]>('/blood-inventory'),
  listDonors: () => fetchJson<DonorItem[]>('/donors'),
  listLogistics: () => fetchJson<CourierItem[]>('/couriers'),
  calculateRoute: (origin: string, destination: string) =>
    fetchJson<RouteResult>('/routes/calculate', {
      method: 'POST',
      body: JSON.stringify({ origin, destination }),
    }),
  escalateCase: (id: string, reason: string) =>
    fetchJson<{ message: string; status: string }>(`/recovery/${id}/escalate`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),
};
