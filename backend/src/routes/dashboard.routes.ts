import { Router, Request, Response } from 'express';
import { MemoryStore } from '../memory/memory-store';
import { DashboardStats, EmergencyRequest, BloodInventoryItem, DonorItem, CourierItem } from '../types';

const router = Router();

// GET /api/dashboard/stats
router.get('/stats', (_req: Request, res: Response) => {
  const memory = MemoryStore.getInstance();
  const requests = memory.listRequests();
  const inventory = memory.listInventory();
  const donors = memory.listDonors();
  const couriers = memory.listCouriers();

  const activeEmergencies = requests.filter((r: EmergencyRequest) =>
    ['analyzing', 'perceived', 'reasoned', 'planned', 'action_in_progress', 'recovered'].includes(r.status)
  ).length;

  const availableUnits = inventory
    .filter((i: BloodInventoryItem) => i.status === 'available' || i.status === 'expiring')
    .reduce((sum: number, item: BloodInventoryItem) => sum + item.units, 0);

  const availableDonors = donors.filter((d: DonorItem) => d.availability === 'available' || d.availability === 'on_call').length;
  const activeDeliveries = couriers.filter((c: CourierItem) => c.status === 'assigned' || c.status === 'in_transit').length;

  const recoveryCount = requests.reduce((sum: number, r: EmergencyRequest) => sum + (r.recoveryCount || 0), 0);
  const resolvedCount = requests.filter((r: EmergencyRequest) => r.status === 'confirmed' || r.status === 'completed').length;
  const totalCount = Math.max(1, requests.length);
  const autonomousResolutionRate = Math.round((resolvedCount / totalCount) * 100);

  const stats: DashboardStats = {
    activeEmergencies,
    availableUnits,
    availableDonors,
    activeDeliveries,
    averageEtaMinutes: 24,
    agentStatus: 'Autonomous Monitoring Active',
    recoveryCount,
    autonomousResolutionRate,
  };

  res.json(stats);
});

export default router;
