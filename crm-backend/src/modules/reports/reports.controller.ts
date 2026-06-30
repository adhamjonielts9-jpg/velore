import { Request, Response } from 'express';
import { reportsService } from './reports.service';
import { sendSuccess } from '../../common/utils/response.util';
import { asyncHandler } from '../../common/utils/async.util';
import { z } from 'zod';

export class ReportsController {
  getDashboard = asyncHandler(async (_req: Request, res: Response) => {
    const result = await reportsService.getDashboardStats();
    sendSuccess(res, result);
  });

  getSalesChart = asyncHandler(async (req: Request, res: Response) => {
    const { from, to, groupBy } = z.object({
      from: z.coerce.date().default(() => new Date(new Date().getFullYear(), 0, 1)),
      to: z.coerce.date().default(() => new Date()),
      groupBy: z.enum(['day', 'month']).default('month'),
    }).parse(req.query);

    const result = await reportsService.getSalesChart(from, to, groupBy);
    sendSuccess(res, result);
  });

  getPipelineChart = asyncHandler(async (_req: Request, res: Response) => {
    const result = await reportsService.getPipelineChart();
    sendSuccess(res, result);
  });
}

export const reportsController = new ReportsController();
