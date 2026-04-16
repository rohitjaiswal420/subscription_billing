import { Router } from 'express';
import { recordUsage, getCurrentUsage, getBillingSummary, getUsers } from '../controllers/usageController';

const router = Router();

router.get('/users', getUsers);
router.post('/usage', recordUsage);
router.get('/users/:id/current-usage', getCurrentUsage);
router.get('/users/:id/billing-summary', getBillingSummary);

export default router;
