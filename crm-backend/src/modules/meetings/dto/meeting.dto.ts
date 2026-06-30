import { z } from 'zod';

export const createMeetingSchema = z.object({
  title: z.string().min(2).max(150).trim(),
  description: z.string().max(2000).optional(),
  dateTime: z.coerce.date(),
  location: z.string().max(255).optional(),
  onlineLink: z.string().url('Noto\'g\'ri URL').optional(),
  attendeeIds: z.array(z.string().cuid()).min(1, 'Kamida 1 ta qatnashuvchi kerak'),
});

export const updateMeetingSchema = createMeetingSchema.partial();

export const meetingQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  search: z.string().optional(),
});

export const calendarQuerySchema = z.object({
  year: z.coerce.number().int().min(2020).max(2100),
  month: z.coerce.number().int().min(1).max(12),
});

export type CreateMeetingDto = z.infer<typeof createMeetingSchema>;
export type UpdateMeetingDto = z.infer<typeof updateMeetingSchema>;
export type MeetingQueryDto = z.infer<typeof meetingQuerySchema>;
export type CalendarQueryDto = z.infer<typeof calendarQuerySchema>;
