import { Router } from 'express';
import quotationRoutes from './quotations';
import healthRoutes from './health';

const router = Router();

router.use('/quotations', quotationRoutes);
router.use('/health', healthRoutes);

export default router;
