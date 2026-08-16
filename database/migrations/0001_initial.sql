-- Initial LifeBridge AI PostgreSQL Database Schema

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(64) DEFAULT 'hospital_staff' NOT NULL,
  organization VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS hospitals (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address TEXT NOT NULL,
  city VARCHAR(100) DEFAULT 'Mumbai' NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  emergency_phone VARCHAR(50) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS blood_banks (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  contact_phone VARCHAR(50) NOT NULL,
  verified BOOLEAN DEFAULT true NOT NULL,
  reliability_score INTEGER DEFAULT 90 NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS blood_inventory (
  id VARCHAR(64) PRIMARY KEY,
  blood_bank_id VARCHAR(64) REFERENCES blood_banks(id) ON DELETE CASCADE,
  facility VARCHAR(255) NOT NULL,
  blood_group VARCHAR(10) NOT NULL,
  component VARCHAR(100) NOT NULL,
  units INTEGER DEFAULT 0 NOT NULL,
  location TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  expiry_date VARCHAR(50) NOT NULL,
  temperature_celsius DOUBLE PRECISION DEFAULT 4.0 NOT NULL,
  status VARCHAR(50) DEFAULT 'available' NOT NULL,
  contact_phone VARCHAR(50) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS donors (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  blood_group VARCHAR(10) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  location TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  availability VARCHAR(50) DEFAULT 'available' NOT NULL,
  verified BOOLEAN DEFAULT true NOT NULL,
  reliability_score INTEGER DEFAULT 90 NOT NULL,
  last_active VARCHAR(50) NOT NULL,
  last_donation_date VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS couriers (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(50) DEFAULT 'ambulance' NOT NULL,
  status VARCHAR(50) DEFAULT 'available' NOT NULL,
  location TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  has_cold_chain BOOLEAN DEFAULT true NOT NULL,
  temp_controlled BOOLEAN DEFAULT true NOT NULL,
  capacity VARCHAR(100) NOT NULL,
  contact_phone VARCHAR(50) NOT NULL,
  driver_name VARCHAR(255),
  vehicle_plate VARCHAR(50),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS emergency_requests (
  id VARCHAR(64) PRIMARY KEY,
  patient_name VARCHAR(255) NOT NULL,
  hospital VARCHAR(255) NOT NULL,
  hospital_location TEXT NOT NULL,
  resource_type VARCHAR(50) DEFAULT 'blood' NOT NULL,
  blood_group VARCHAR(10) NOT NULL,
  quantity INTEGER DEFAULT 1 NOT NULL,
  urgency VARCHAR(50) DEFAULT 'urgent' NOT NULL,
  medicine VARCHAR(255),
  status VARCHAR(50) DEFAULT 'analyzing' NOT NULL,
  match_summary TEXT NOT NULL,
  selected_resource VARCHAR(255) NOT NULL,
  selected_resource_id VARCHAR(64),
  assigned_courier_id VARCHAR(64),
  assigned_courier_name VARCHAR(255),
  eta_minutes INTEGER DEFAULT 0 NOT NULL,
  confidence DOUBLE PRECISION DEFAULT 0.0 NOT NULL,
  recovery_count INTEGER DEFAULT 0 NOT NULL,
  max_retries INTEGER DEFAULT 3 NOT NULL,
  current_agent_run_id VARCHAR(64),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS agent_events (
  id VARCHAR(64) PRIMARY KEY,
  run_id VARCHAR(64) NOT NULL,
  request_id VARCHAR(64) REFERENCES emergency_requests(id) ON DELETE CASCADE,
  phase VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  detail TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'complete' NOT NULL,
  timestamp VARCHAR(50) NOT NULL,
  latency_ms INTEGER,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Optimization Indexes
CREATE INDEX IF NOT EXISTS idx_inventory_group ON blood_inventory (blood_group, status);
CREATE INDEX IF NOT EXISTS idx_donors_group ON donors (blood_group, availability);
CREATE INDEX IF NOT EXISTS idx_couriers_status ON couriers (status, has_cold_chain);
CREATE INDEX IF NOT EXISTS idx_requests_status ON emergency_requests (status, urgency);
CREATE INDEX IF NOT EXISTS idx_events_request ON agent_events (request_id, created_at);
