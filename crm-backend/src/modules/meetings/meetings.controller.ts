import { Request, Response } from 'express';
import { meetingsService } from './meetings.service';
import { createMeetingSchema, updateMeetingSchema, meetingQuerySchema, calendarQuerySchema } from './dto/meeting.dto';
import { sendSuccess, sendCreated, sendPaginated } from '../../common/utils/response.util';
import { asyncHandler } from '../../common/utils/async.util';

export class MeetingsController {
  findAll = asyncHandler(async (req: Request, res: Response) => {
    const query = meetingQuerySchema.parse(req.query);
    const result = await meetingsService.findAll(query);
    sendPaginated(res, result.data, result.meta);
  });

  getCalendar = asyncHandler(async (req: Request, res: Response) => {
    const query = calendarQuerySchema.parse(req.query);
    const result = await meetingsService.getCalendar(query);
    sendSuccess(res, result);
  });

  findById = asyncHandler(async (req: Request, res: Response) => {
    const result = await meetingsService.findById(req.params.id);
    sendSuccess(res, result);
  });

  create = asyncHandler(async (req: Request, res: Response) => {
    const dto = createMeetingSchema.parse(req.body);
    const result = await meetingsService.create(dto, req.user!.id, req);
    sendCreated(res, result, 'Uchrashuv yaratildi');
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const dto = updateMeetingSchema.parse(req.body);
    const result = await meetingsService.update(req.params.id, dto, req.user!.id, req);
    sendSuccess(res, result, 'Uchrashuv yangilandi');
  });

  delete = asyncHandler(async (req: Request, res: Response) => {
    await meetingsService.delete(req.params.id, req.user!.id, req);
    sendSuccess(res, null, 'Uchrashuv o\'chirildi');
  });
}

export const meetingsController = new MeetingsController();
