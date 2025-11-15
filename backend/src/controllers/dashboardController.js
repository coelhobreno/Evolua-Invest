import { DashboardService } from '../services/dashboardService.js';

export class DashboardController {
  constructor() {
    this.dashboardService = new DashboardService();
  }

  async getDashboard(req, res) {
    try {
      const userId = req.user.id;
      const dashboard = await this.dashboardService.getDashboard(userId);
      
      return res.status(200).json({
        success: true,
        data: dashboard
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}
