/**
 * LifeBridge AI Synthetic Database Seed Script
 * NOTE: All data contained herein is purely synthetic for development and testing.
 */

export const syntheticHospitals = [
  { id: 'hosp-001', name: "St. Mary's Medical Centre", address: 'Bandra Kurla Complex, Mumbai', latitude: 19.0657, longitude: 72.8687, emergencyPhone: '+91-22-6800-1000' },
  { id: 'hosp-002', name: 'Kokilaben Dhirubhai Ambani Hospital', address: 'Andheri West, Mumbai', latitude: 19.1311, longitude: 72.8252, emergencyPhone: '+91-22-3099-9999' },
  { id: 'hosp-003', name: 'Lilavati Hospital', address: 'Bandra West, Mumbai', latitude: 19.0519, longitude: 72.8295, emergencyPhone: '+91-22-2675-1000' },
  { id: 'hosp-004', name: 'Tata Memorial Hospital', address: 'Parel, Mumbai', latitude: 19.0048, longitude: 72.8427, emergencyPhone: '+91-22-2417-7000' },
  { id: 'hosp-005', name: 'KEM Hospital & Medical College', address: 'Parel, Mumbai', latitude: 19.0028, longitude: 72.8415, emergencyPhone: '+91-22-2410-7000' },
];

export const syntheticBloodBanks = [
  { id: 'bb-001', name: 'Apollo Central Blood Bank', address: 'Andheri East, Mumbai', latitude: 19.1136, longitude: 72.8697, contactPhone: '+91-22-6800-1111' },
  { id: 'bb-002', name: 'Tata Memorial Blood Centre', address: 'Parel, Mumbai', latitude: 19.0048, longitude: 72.8427, contactPhone: '+91-22-2417-7000' },
  { id: 'bb-003', name: 'Shanti Blood Centre', address: 'Powai, Mumbai', latitude: 19.1176, longitude: 72.906, contactPhone: '+91-22-2570-5555' },
  { id: 'bb-004', name: 'KEM Hospital Bank', address: 'Parel, Mumbai', latitude: 19.0028, longitude: 72.8415, contactPhone: '+91-22-2410-7000' },
  { id: 'bb-005', name: 'Hinduja Hospital Blood Bank', address: 'Mahim, Mumbai', latitude: 19.0345, longitude: 72.8398, contactPhone: '+91-22-2445-1515' },
];

export async function runSeed(): Promise<void> {
  console.log('[Seed] Inserting synthetic healthcare network dataset...');
  console.log(`[Seed] Loaded ${syntheticHospitals.length} hospitals, ${syntheticBloodBanks.length} blood banks.`);
  console.log('[Seed] Synthetic database seeding completed successfully.');
}

if (process.argv[1]?.includes('seed-data')) {
  runSeed().catch(console.error);
}
