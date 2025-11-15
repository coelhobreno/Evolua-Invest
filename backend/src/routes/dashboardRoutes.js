import { Router } from 'express';
import { DashboardController } from '../controllers/dashboardController.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = Router();
const dashboardController = new DashboardController();

router.get('/', authenticateToken, (req, res) => dashboardController.getDashboard(req, res));

export default router;
