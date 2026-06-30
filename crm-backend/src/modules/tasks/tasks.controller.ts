import { Request, Response } from 'express';
import { tasksService } from './tasks.service';
import { createTaskSchema, updateTaskSchema, updateTaskStatusSchema, taskQuerySchema } from './dto/task.dto';
import { sendSuccess, sendCreated, sendPaginated } from '../../common/utils/response.util';
import { asyncHandler } from '../../common/utils/async.util';

export class TasksController {
  findAll = asyncHandler(async (req: Request, res: Response) => {
    const query = taskQuerySchema.parse(req.query);
    const result = await tasksService.findAll(query);
    sendPaginated(res, result.data, result.meta);
  });

  findById = asyncHandler(async (req: Request, res: Response) => {
    const result = await tasksService.findById(req.params.id);
    sendSuccess(res, result);
  });

  create = asyncHandler(async (req: Request, res: Response) => {
    const dto = createTaskSchema.parse(req.body);
    const result = await tasksService.create(dto, req.user!.id, req);
    sendCreated(res, result, 'Vazifa yaratildi');
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const dto = updateTaskSchema.parse(req.body);
    const result = await tasksService.update(req.params.id, dto, req.user!.id, req);
    sendSuccess(res, result, 'Vazifa yangilandi');
  });

  updateStatus = asyncHandler(async (req: Request, res: Response) => {
    const dto = updateTaskStatusSchema.parse(req.body);
    const result = await tasksService.updateStatus(req.params.id, dto, req.user!.id, req);
    sendSuccess(res, result, 'Status yangilandi');
  });

  delete = asyncHandler(async (req: Request, res: Response) => {
    await tasksService.delete(req.params.id, req.user!.id, req);
    sendSuccess(res, null, 'Vazifa o\'chirildi');
  });
}

export const tasksController = new TasksController();
