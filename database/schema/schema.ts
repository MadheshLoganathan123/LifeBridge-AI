import { pgTable, text, serial, timestamp, integer, boolean, doublePrecision, jsonb } from 'drizzle-orm/pg-core';

// Users / Operators
export const usersTable = pgTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  role: text('role').notNull().default('hospital_staff'),
  organization: text('organization').notNull(),
  passwordHash: text('password_hash'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Hospitals / Facilities
export const hospitalsTable = pgTable('hospitals', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  address: text('address').notNull(),
  city: text('city').notNull().default('Mumbai'),
  latitude: doublePrecision('latitude').notNull(),
  longitude: doublePrecision('longitude').notNull(),
  emergencyPhone: text('emergency_phone').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Blood Banks
export const bloodBanksTable = pgTable('blood_banks', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  address: text('address').notNull(),
  latitude: doublePrecision('latitude').notNull(),
  longitude: doublePrecision('longitude').notNull(),
  contactPhone: text('contact_phone').notNull(),
  verified: boolean('verified').default(true).notNull(),
  reliabilityScore: integer('reliability_score').default(90).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Blood Inventory Units
export const bloodInventoryTable = pgTable('blood_inventory', {
  id: text('id').primaryKey(),
  bloodBankId: text('blood_bank_id').references(() => bloodBanksTable.id).notNull(),
  facility: text('facility').notNull(),
  bloodGroup: text('blood_group').notNull(),
  component: text('component').notNull(),
  units: integer('units').notNull().default(0),
  location: text('location').notNull(),
  latitude: doublePrecision('latitude').notNull(),
  longitude: doublePrecision('longitude').notNull(),
  expiryDate: text('expiry_date').notNull(),
  temperatureCelsius: doublePrecision('temperature_celsius').notNull().default(4.0),
  status: text('status').notNull().default('available'),
  contactPhone: text('contact_phone').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Donors
export const donorsTable = pgTable('donors', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  bloodGroup: text('blood_group').notNull(),
  phone: text('phone').notNull(),
  location: text('location').notNull(),
  latitude: doublePrecision('latitude').notNull(),
  longitude: doublePrecision('longitude').notNull(),
  availability: text('availability').notNull().default('available'),
  verified: boolean('verified').default(true).notNull(),
  reliabilityScore: integer('reliability_score').default(90).notNull(),
  lastActive: text('last_active').notNull(),
  lastDonationDate: text('last_donation_date'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Courier / Ambulance Fleet
export const couriersTable = pgTable('couriers', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  type: text('type').notNull().default('ambulance'),
  status: text('status').notNull().default('available'),
  location: text('location').notNull(),
  latitude: doublePrecision('latitude').notNull(),
  longitude: doublePrecision('longitude').notNull(),
  hasColdChain: boolean('has_cold_chain').default(true).notNull(),
  tempControlled: boolean('temp_controlled').default(true).notNull(),
  capacity: text('capacity').notNull(),
  contactPhone: text('contact_phone').notNull(),
  driverName: text('driver_name'),
  vehiclePlate: text('vehicle_plate'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Emergency Coordination Requests
export const emergencyRequestsTable = pgTable('emergency_requests', {
  id: text('id').primaryKey(),
  patientName: text('patient_name').notNull(),
  hospital: text('hospital').notNull(),
  hospitalLocation: text('hospital_location').notNull(),
  resourceType: text('resource_type').notNull().default('blood'),
  bloodGroup: text('blood_group').notNull(),
  quantity: integer('quantity').notNull().default(1),
  urgency: text('urgency').notNull().default('urgent'),
  medicine: text('medicine'),
  status: text('status').notNull().default('analyzing'),
  matchSummary: text('match_summary').notNull(),
  selectedResource: text('selected_resource').notNull(),
  selectedResourceId: text('selected_resource_id'),
  assignedCourierId: text('assigned_courier_id'),
  assignedCourierName: text('assigned_courier_name'),
  etaMinutes: integer('eta_minutes').default(0).notNull(),
  confidence: doublePrecision('confidence').default(0.0).notNull(),
  recoveryCount: integer('recovery_count').default(0).notNull(),
  maxRetries: integer('max_retries').default(3).notNull(),
  currentAgentRunId: text('current_agent_run_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Agent Execution Events Audit Trail
export const agentEventsTable = pgTable('agent_events', {
  id: text('id').primaryKey(),
  runId: text('run_id').notNull(),
  requestId: text('request_id').references(() => emergencyRequestsTable.id).notNull(),
  phase: text('phase').notNull(),
  title: text('title').notNull(),
  detail: text('detail').notNull(),
  status: text('status').notNull().default('complete'),
  timestamp: text('timestamp').notNull(),
  latencyMs: integer('latency_ms'),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
