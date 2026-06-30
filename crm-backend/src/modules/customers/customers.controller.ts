import { Request, Response } from 'express';
import { customersService } from './customers.service';
import { createCustomerSchema, updateCustomerSchema, customerQuerySchema } from './dto/customer.dto';
import { sendSuccess, sendCreated, sendPaginated } from '../../common/utils/response.util';
import { asyncHandler } from '../../common/utils/async.util';
import { z } from 'zod';

export class CustomersController {
  findAll = asyncHandler(async (req: Request, res: Response) => {
    const query = customerQuerySchema.parse(req.query);
    const result = await customersService.findAll(query);
    sendPaginated(res, result.data, result.meta);
  });

  findById = asyncHandler(async (req: Request, res: Response) => {
    const result = await customersService.findById(req.params.id);
    sendSuccess(res, result);
  });

  create = asyncHandler(async (req: Request, res: Response) => {
    const dto = createCustomerSchema.parse(req.body);
    const result = await customersService.create(dto, req.user!.id, req);
    sendCreated(res, result, 'Mijoz muvaffaqiyatli yaratildi');
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const dto = updateCustomerSchema.parse(req.body);
    const result = await customersService.update(req.params.id, dto, req.user!.id, req);
    sendSuccess(res, result, 'Mijoz yangilandi');
  });

  delete = asyncHandler(async (req: Request, res: Response) => {
    await customersService.delete(req.params.id, req.user!.id, req);
    sendSuccess(res, null, 'Mijoz o\'chirildi');
  });

  getTimeline = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit } = z.object({
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(50).default(20),
    }).parse(req.query);
    const result = await customersService.getTimeline(req.params.id, page, limit);
    sendPaginated(res, result.data, result.meta);
  });

  addNote = asyncHandler(async (req: Request, res: Response) => {
    const { note } = z.object({ note: z.string().min(1).max(2000) }).parse(req.body);
    const result = await customersService.addTimelineNote(req.params.id, note, req.user!.id);
    sendCreated(res, result, 'Izoh qo\'shildi');
  });
}

export const customersController = new CustomersController();
