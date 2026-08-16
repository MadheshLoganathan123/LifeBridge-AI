import { Router, Request, Response } from 'express';
import { OSRMRoutingService } from '../integrations/routing/osrm-routing-service';

const router = Router();

// POST /api/routes/calculate
router.post('/calculate', async (req: Request, res: Response) => {
  const routing = OSRMRoutingService.getInstance();
  const { origin, destination, originCoords, destCoords } = req.body;

  const startCoords = originCoords || { latitude: 19.1136, longitude: 72.8697, address: origin || 'Andheri East, Mumbai' };
  const endCoords = destCoords || { latitude: 19.0657, longitude: 72.8687, address: destination || 'Bandra Kurla Complex, Mumbai' };

  const result = await routing.calculateRoute(
    startCoords,
    endCoords,
    origin || 'Apollo Blood Bank',
    destination || "St. Mary's Medical Centre"
  );

  res.json(result);
});

export default router;
