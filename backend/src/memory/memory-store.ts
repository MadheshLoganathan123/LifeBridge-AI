import { AgentEvent, EmergencyRequest, EmergencyCoordinationState, BloodInventoryItem, DonorItem, CourierItem } from '../types';

export interface ResourceReliabilityRecord {
  resourceId: string;
  successCount: number;
  failureCount: number;
  lastSuccessTimestamp: number;
  lastFailureTimestamp: number;
  score: number; // 0 - 100
}

export class MemoryStore {
  private static instance: MemoryStore;

  // In-memory registries (backed by DB in production)
  private emergencyRequests: Map<string, EmergencyRequest> = new Map();
  private agentEvents: Map<string, AgentEvent[]> = new Map();
  private activeStates: Map<string, EmergencyCoordinationState> = new Map();
  private bloodInventory: Map<string, BloodInventoryItem> = new Map();
  private donors: Map<string, DonorItem> = new Map();
  private couriers: Map<string, CourierItem> = new Map();
  private reliabilityRecords: Map<string, ResourceReliabilityRecord> = new Map();

  private constructor() {
    this.seedInitialData();
  }

  public static getInstance(): MemoryStore {
    if (!MemoryStore.instance) {
      MemoryStore.instance = new MemoryStore();
    }
    return MemoryStore.instance;
  }

  // Emergency Requests
  public saveRequest(request: EmergencyRequest): void {
    this.emergencyRequests.set(request.id, { ...request, updatedAt: new Date().toISOString() });
  }

  public getRequest(id: string): EmergencyRequest | undefined {
    return this.emergencyRequests.get(id);
  }

  public listRequests(): EmergencyRequest[] {
    return Array.from(this.emergencyRequests.values()).sort((a, b) => {
      const urgencyOrder: Record<string, number> = { critical: 0, urgent: 1, standard: 2 };
      const uA = urgencyOrder[a.urgency] ?? 2;
      const uB = urgencyOrder[b.urgency] ?? 2;
      if (uA !== uB) return uA - uB;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  public deleteRequest(id: string): boolean {
    return this.emergencyRequests.delete(id);
  }

  // Coordination States
  public saveState(state: EmergencyCoordinationState): void {
    this.activeStates.set(state.requestId, state);
    if (state.request) {
      this.saveRequest(state.request);
    }
  }

  public getState(requestId: string): EmergencyCoordinationState | undefined {
    return this.activeStates.get(requestId);
  }

  // Agent Events
  public appendEvent(event: AgentEvent): void {
    const list = this.agentEvents.get(event.requestId) || [];
    list.push(event);
    this.agentEvents.set(event.requestId, list);
  }

  public getEvents(requestId: string): AgentEvent[] {
    return this.agentEvents.get(requestId) || [];
  }

  // Inventory
  public listInventory(): BloodInventoryItem[] {
    return Array.from(this.bloodInventory.values());
  }

  public getInventoryItem(id: string): BloodInventoryItem | undefined {
    return this.bloodInventory.get(id);
  }

  public updateInventoryUnits(id: string, deltaUnits: number): boolean {
    const item = this.bloodInventory.get(id);
    if (!item) return false;
    item.units = Math.max(0, item.units + deltaUnits);
    if (item.units === 0) item.status = 'depleted';
    this.bloodInventory.set(id, item);
    return true;
  }

  // Donors
  public listDonors(): DonorItem[] {
    return Array.from(this.donors.values());
  }

  public getDonor(id: string): DonorItem | undefined {
    return this.donors.get(id);
  }

  public updateDonorAvailability(id: string, availability: DonorItem['availability']): void {
    const donor = this.donors.get(id);
    if (donor) {
      donor.availability = availability;
      this.donors.set(id, donor);
    }
  }

  // Couriers
  public listCouriers(): CourierItem[] {
    return Array.from(this.couriers.values());
  }

  public getCourier(id: string): CourierItem | undefined {
    return this.couriers.get(id);
  }

  public updateCourierStatus(id: string, status: CourierItem['status']): void {
    const courier = this.couriers.get(id);
    if (courier) {
      courier.status = status;
      this.couriers.set(id, courier);
    }
  }

  // Time-decayed reliability scoring
  public recordResourceOutcome(resourceId: string, success: boolean): void {
    const now = Date.now();
    let record = this.reliabilityRecords.get(resourceId);
    if (!record) {
      record = {
        resourceId,
        successCount: 0,
        failureCount: 0,
        lastSuccessTimestamp: 0,
        lastFailureTimestamp: 0,
        score: 85,
      };
    }

    if (success) {
      record.successCount += 1;
      record.lastSuccessTimestamp = now;
      record.score = Math.min(100, record.score + 5);
    } else {
      record.failureCount += 1;
      record.lastFailureTimestamp = now;
      record.score = Math.max(10, record.score - 20);
    }

    this.reliabilityRecords.set(resourceId, record);
  }

  public getResourceReliabilityScore(resourceId: string): number {
    const record = this.reliabilityRecords.get(resourceId);
    if (!record) return 90; // Default prior score

    // Apply time decay: failures older than 24 hours slowly recover
    const now = Date.now();
    const hoursSinceFailure = record.lastFailureTimestamp > 0 ? (now - record.lastFailureTimestamp) / (1000 * 60 * 60) : 100;
    const decayBonus = Math.min(15, Math.floor(hoursSinceFailure / 6));

    return Math.min(100, Math.max(10, record.score + decayBonus));
  }

  // Synthetic Baseline Seed Data
  private seedInitialData(): void {
    const initialEmergencies: EmergencyRequest[] = [
      {
        id: 'emg-2408-001',
        patientName: 'Aarav Mehta (Trauma ICU)',
        resourceType: 'blood',
        bloodGroup: 'O+',
        quantity: 4,
        urgency: 'critical',
        hospital: "St. Mary's Medical Centre",
        hospitalLocation: 'Bandra Kurla Complex, Mumbai',
        coordinates: { latitude: 19.0657, longitude: 72.8687, address: 'Bandra Kurla Complex, Mumbai' },
        medicine: null,
        status: 'confirmed',
        createdAt: new Date(Date.now() - 36 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        matchSummary: '4 compatible O+ packed red-cell units secured from Apollo Blood Bank',
        selectedResource: 'Apollo Blood Bank · Andheri',
        selectedResourceId: 'inv-001',
        assignedCourierId: 'log-001',
        assignedCourierName: 'Rapid Response 07 (Ambulance)',
        etaMinutes: 24,
        confidence: 0.96,
        recoveryCount: 0,
        maxRetries: 3,
      },
      {
        id: 'emg-2408-002',
        patientName: 'Priya Sharma (Obstetric Emergency)',
        resourceType: 'blood',
        bloodGroup: 'AB-',
        quantity: 2,
        urgency: 'urgent',
        hospital: 'Kokilaben Dhirubhai Ambani Hospital',
        hospitalLocation: 'Andheri West, Mumbai',
        coordinates: { latitude: 19.1311, longitude: 72.8252, address: 'Andheri West, Mumbai' },
        medicine: null,
        status: 'recovered',
        createdAt: new Date(Date.now() - 65 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
        matchSummary: 'Original courier failed; recovered via Shanti Blood Centre & SwiftMed Courier 12',
        selectedResource: 'Shanti Blood Centre · Powai',
        selectedResourceId: 'inv-003',
        assignedCourierId: 'log-002',
        assignedCourierName: 'SwiftMed Courier 12',
        etaMinutes: 31,
        confidence: 0.88,
        recoveryCount: 1,
        maxRetries: 3,
      },
      {
        id: 'emg-2408-003',
        patientName: 'Critical Neuro ICU',
        resourceType: 'medicine',
        bloodGroup: 'O+',
        quantity: 8,
        urgency: 'standard',
        hospital: 'Lilavati Hospital',
        hospitalLocation: 'Bandra West, Mumbai',
        coordinates: { latitude: 19.0519, longitude: 72.8295, address: 'Bandra West, Mumbai' },
        medicine: 'Norepinephrine 4mg',
        status: 'completed',
        createdAt: new Date(Date.now() - 140 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 70 * 60 * 1000).toISOString(),
        matchSummary: 'Medicine delivered and acknowledged by hospital pharmacy',
        selectedResource: 'Fortis Pharmacy · Mulund',
        selectedResourceId: 'med-001',
        assignedCourierId: 'log-003',
        assignedCourierName: 'CityCare Ambulance 03',
        etaMinutes: 0,
        confidence: 0.99,
        recoveryCount: 0,
        maxRetries: 3,
      },
    ];

    initialEmergencies.forEach((e) => this.saveRequest(e));

    const initialEvents: AgentEvent[] = [
      {
        id: 'evt-001',
        runId: 'run-001',
        requestId: 'emg-2408-001',
        phase: 'perceive',
        title: 'Emergency Signal Normalized',
        detail: 'Perceived 4 units O+ PRBC required for St. Marys Trauma ICU. Normalized constraint matrix.',
        status: 'complete',
        timestamp: '14:18:02',
        latencyMs: 145,
      },
      {
        id: 'evt-002',
        runId: 'run-001',
        requestId: 'emg-2408-001',
        phase: 'reason',
        title: 'Multi-Constraint Reasoning Matrix',
        detail: 'Evaluated 12 blood banks, cold-chain compliance, and O+ shelf-life requirements.',
        status: 'complete',
        timestamp: '14:18:04',
        latencyMs: 780,
      },
      {
        id: 'evt-003',
        runId: 'run-001',
        requestId: 'emg-2408-001',
        phase: 'plan',
        title: 'Multi-Leg Logistics Plan Synthesized',
        detail: 'Selected Apollo Blood Bank (Andheri) + Rapid Response 07. Route ETA: 24 min via BKC connector.',
        status: 'complete',
        timestamp: '14:18:07',
        latencyMs: 410,
      },
      {
        id: 'evt-004',
        runId: 'run-001',
        requestId: 'emg-2408-001',
        phase: 'act',
        title: 'Automated Dispatches Disseminated',
        detail: 'Reserved 4 O+ units at Apollo; Dispatched digital dispatch to Rapid Response 07 driver.',
        status: 'complete',
        timestamp: '14:18:11',
        latencyMs: 230,
      },
      {
        id: 'evt-005',
        runId: 'run-001',
        requestId: 'emg-2408-001',
        phase: 'verify',
        title: 'Verification & Telemetry Confirmed',
        detail: 'Cold-chain sensor active (3.8°C). Driver acknowledged pickup. ETA 24 min.',
        status: 'complete',
        timestamp: '14:18:14',
        latencyMs: 190,
      },
    ];

    initialEvents.forEach((ev) => this.appendEvent(ev));

    const initialInventory: BloodInventoryItem[] = [
      {
        id: 'inv-001',
        bloodBankId: 'bb-001',
        facility: 'Apollo Blood Bank',
        bloodGroup: 'O+',
        component: 'Packed Red Blood Cells',
        units: 18,
        location: 'Andheri East, Mumbai',
        coordinates: { latitude: 19.1136, longitude: 72.8697, address: 'Andheri East, Mumbai' },
        expiryDate: '2026-08-28',
        temperatureCelsius: 4.0,
        status: 'available',
        verifiedAt: new Date().toISOString(),
        contactPhone: '+91-22-6800-1111',
      },
      {
        id: 'inv-002',
        bloodBankId: 'bb-002',
        facility: 'Tata Memorial Blood Centre',
        bloodGroup: 'O-',
        component: 'Packed Red Blood Cells',
        units: 6,
        location: 'Parel, Mumbai',
        coordinates: { latitude: 19.0048, longitude: 72.8427, address: 'Parel, Mumbai' },
        expiryDate: '2026-08-25',
        temperatureCelsius: 3.8,
        status: 'available',
        verifiedAt: new Date().toISOString(),
        contactPhone: '+91-22-2417-7000',
      },
      {
        id: 'inv-003',
        bloodBankId: 'bb-003',
        facility: 'Shanti Blood Centre',
        bloodGroup: 'AB-',
        component: 'Platelets',
        units: 3,
        location: 'Powai, Mumbai',
        coordinates: { latitude: 19.1176, longitude: 72.906, address: 'Powai, Mumbai' },
        expiryDate: '2026-08-20',
        temperatureCelsius: 22.0,
        status: 'expiring',
        verifiedAt: new Date().toISOString(),
        contactPhone: '+91-22-2570-5555',
      },
      {
        id: 'inv-004',
        bloodBankId: 'bb-004',
        facility: 'KEM Hospital Blood Bank',
        bloodGroup: 'B+',
        component: 'Whole Blood',
        units: 24,
        location: 'Parel, Mumbai',
        coordinates: { latitude: 19.0028, longitude: 72.8415, address: 'Parel, Mumbai' },
        expiryDate: '2026-08-30',
        temperatureCelsius: 4.2,
        status: 'available',
        verifiedAt: new Date().toISOString(),
        contactPhone: '+91-22-2410-7000',
      },
      {
        id: 'inv-005',
        bloodBankId: 'bb-005',
        facility: 'Hinduja Hospital Blood Bank',
        bloodGroup: 'A+',
        component: 'Packed Red Blood Cells',
        units: 14,
        location: 'Mahim, Mumbai',
        coordinates: { latitude: 19.0345, longitude: 72.8398, address: 'Mahim, Mumbai' },
        expiryDate: '2026-08-27',
        temperatureCelsius: 3.9,
        status: 'available',
        verifiedAt: new Date().toISOString(),
        contactPhone: '+91-22-2445-1515',
      },
    ];

    initialInventory.forEach((inv) => this.bloodInventory.set(inv.id, inv));

    const initialDonors: DonorItem[] = [
      {
        id: 'don-001',
        name: 'Rohan Desai',
        bloodGroup: 'O+',
        location: 'Vile Parle East, Mumbai',
        coordinates: { latitude: 19.1008, longitude: 72.8488, address: 'Vile Parle East, Mumbai' },
        distanceKm: 4.2,
        lastActive: '2 min ago',
        availability: 'available',
        verified: true,
        phone: '+91-98200-11223',
        reliabilityScore: 98,
      },
      {
        id: 'don-002',
        name: 'Nisha Kapoor',
        bloodGroup: 'O-',
        location: 'Dadar West, Mumbai',
        coordinates: { latitude: 19.0178, longitude: 72.8478, address: 'Dadar West, Mumbai' },
        distanceKm: 7.8,
        lastActive: '8 min ago',
        availability: 'on_call',
        verified: true,
        phone: '+91-98200-22334',
        reliabilityScore: 95,
      },
      {
        id: 'don-003',
        name: 'Vikram Shah',
        bloodGroup: 'AB-',
        location: 'Powai, Mumbai',
        coordinates: { latitude: 19.1197, longitude: 72.9051, address: 'Powai, Mumbai' },
        distanceKm: 12.6,
        lastActive: '14 min ago',
        availability: 'available',
        verified: true,
        phone: '+91-98200-33445',
        reliabilityScore: 92,
      },
      {
        id: 'don-004',
        name: 'Ananya Rao',
        bloodGroup: 'B+',
        location: 'Sion, Mumbai',
        coordinates: { latitude: 19.0434, longitude: 72.8634, address: 'Sion, Mumbai' },
        distanceKm: 5.1,
        lastActive: '1 hr ago',
        availability: 'on_call',
        verified: true,
        phone: '+91-98200-44556',
        reliabilityScore: 88,
      },
      {
        id: 'don-005',
        name: 'Kunal Singhania',
        bloodGroup: 'A-',
        location: 'Bandra West, Mumbai',
        coordinates: { latitude: 19.0596, longitude: 72.8295, address: 'Bandra West, Mumbai' },
        distanceKm: 3.4,
        lastActive: '5 min ago',
        availability: 'available',
        verified: true,
        phone: '+91-98200-55667',
        reliabilityScore: 96,
      },
    ];

    initialDonors.forEach((d) => this.donors.set(d.id, d));

    const initialCouriers: CourierItem[] = [
      {
        id: 'log-001',
        name: 'Rapid Response 07',
        type: 'ambulance',
        status: 'assigned',
        location: 'Andheri East, Mumbai',
        coordinates: { latitude: 19.1136, longitude: 72.8697, address: 'Andheri East' },
        etaMinutes: 24,
        capacity: '4 blood boxes (Cold Chain Active)',
        hasColdChain: true,
        tempControlled: true,
        contactPhone: '+91-99887-11001',
        driverName: 'Suresh Patil',
        vehiclePlate: 'MH-02-ER-7707',
      },
      {
        id: 'log-002',
        name: 'SwiftMed Courier 12',
        type: 'medical_courier',
        status: 'available',
        location: 'Powai, Mumbai',
        coordinates: { latitude: 19.1176, longitude: 72.906, address: 'Powai' },
        etaMinutes: 31,
        capacity: '2 medicine crates / 4 blood pouches',
        hasColdChain: true,
        tempControlled: true,
        contactPhone: '+91-99887-22002',
        driverName: 'Imran Khan',
        vehiclePlate: 'MH-03-MC-1212',
      },
      {
        id: 'log-003',
        name: 'CityCare Ambulance 03',
        type: 'ambulance',
        status: 'available',
        location: 'Bandra West, Mumbai',
        coordinates: { latitude: 19.0596, longitude: 72.8295, address: 'Bandra West' },
        etaMinutes: 19,
        capacity: '6 blood boxes',
        hasColdChain: true,
        tempControlled: true,
        contactPhone: '+91-99887-33003',
        driverName: 'Rajesh Nair',
        vehiclePlate: 'MH-01-AM-0303',
      },
      {
        id: 'log-004',
        name: 'SkyDrop Medical Drone Alpha',
        type: 'drone',
        status: 'available',
        location: 'BKC Vertiport, Mumbai',
        coordinates: { latitude: 19.0657, longitude: 72.8687, address: 'BKC Vertiport' },
        etaMinutes: 11,
        capacity: '2 blood units (Express Cold Pouch)',
        hasColdChain: true,
        tempControlled: true,
        contactPhone: '+91-99887-44004',
        driverName: 'Autonomous Drone Flight Control',
        vehiclePlate: 'DRN-IND-001',
      },
    ];

    initialCouriers.forEach((c) => this.couriers.set(c.id, c));
  }
}
