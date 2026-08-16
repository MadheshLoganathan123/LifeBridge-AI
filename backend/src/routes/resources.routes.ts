import { Router, Request, Response } from 'express';
import { MemoryStore } from '../memory/memory-store';
import { BloodInventoryItem, DonorItem, CourierItem } from '../types';

const router = Router();

// GET /api/blood-inventory
router.get('/blood-inventory', (_req: Request, res: Response) => {
  const memory = MemoryStore.getInstance();
  res.json(memory.listInventory());
});

// GET /api/blood-banks
router.get('/blood-banks', (_req: Request, res: Response) => {
  const memory = MemoryStore.getInstance();
  const inventory = memory.listInventory();

  // Aggregate by facility
  const facilities = new Map<string, { id: string; name: string; location: string; totalUnits: number; phone: string }>();
  for (const item of inventory) {
    const existing = facilities.get(item.facility) || {
      id: item.bloodBankId,
      name: item.facility,
      location: item.location,
      totalUnits: 0,
      phone: item.contactPhone,
    };
    existing.totalUnits += item.units;
    facilities.set(item.facility, existing);
  }

  res.json(Array.from(facilities.values()));
});

// GET /api/blood-banks/:id
router.get('/blood-banks/:id', (req: Request, res: Response) => {
  const memory = MemoryStore.getInstance();
  const inventory = memory.listInventory().filter((i: BloodInventoryItem) => i.bloodBankId === req.params.id);

  if (inventory.length === 0) {
    res.status(404).json({ error: 'Blood bank not found' });
    return;
  }

  res.json({
    id: req.params.id,
    facility: inventory[0].facility,
    location: inventory[0].location,
    contactPhone: inventory[0].contactPhone,
    inventory,
  });
});

// GET /api/donors
router.get('/donors', (req: Request, res: Response) => {
  const memory = MemoryStore.getInstance();
  let donors = memory.listDonors();

  if (req.query.bloodGroup) {
    donors = donors.filter((d: DonorItem) => d.bloodGroup === req.query.bloodGroup);
  }
  if (req.query.availability) {
    donors = donors.filter((d: DonorItem) => d.availability === req.query.availability);
  }

  res.json(donors);
});

// GET /api/couriers
router.get('/couriers', (req: Request, res: Response) => {
  const memory = MemoryStore.getInstance();
  let couriers = memory.listCouriers();

  if (req.query.status) {
    couriers = couriers.filter((c: CourierItem) => c.status === req.query.status);
  }

  res.json(couriers);
});

export default router;
