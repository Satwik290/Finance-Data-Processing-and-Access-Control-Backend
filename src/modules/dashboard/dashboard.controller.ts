import { Request, Response, NextFunction } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import * as dashboardService from './dashboard.service';

export const getStats = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const stats = await dashboardService.getDashboardStats(req.user.id);
  res.status(200).json({ status: 'success', data: { stats } });
});
