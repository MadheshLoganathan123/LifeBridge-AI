import { Router } from 'express';
import authRoutes from './auth.routes';
import emergenciesRoutes from './emergencies.routes';
import agentRoutes from './agent.routes';
import resourcesRoutes from './resources.routes';
import coordinationRoutes from './coordination.routes';
import recoveryRoutes from './recovery.routes';
import routesRoutes from './routes.routes';
import dashboardRoutes from './dashboard.routes';
import healthRoutes from './health.routes';

const router = Router();

router.use('/', healthRoutes);
router.use('/auth', authRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/emergency-requests', emergenciesRoutes);
router.use('/agent', agentRoutes);
router.use('/', resourcesRoutes); // exposes /blood-inventory, /blood-banks, /donors, /couriers
router.use('/coordination', coordinationRoutes);
router.use('/recovery', recoveryRoutes);
router.use('/routes', routesRoutes);

export default router;
