import { z } from 'zod';

export const createTaskSchema = z.object({
  title: z.string().min(2).max(150).trim(),
  description: z.string().max(2000).optional(),
  dueDate: z.coerce.date().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  status: z.enum(['TODO', 'IN_PROGRESS', 'COMPLETED']).default('TODO'),
  reminderAt: z.coerce.date().optional(),
  assignedToId: z.string().cuid('Noto\'g\'ri xodim ID'),
  customerId: z.string().cuid().optional(),
  dealId: z.string().cuid().optional(),
});

export const updateTaskSchema = createTaskSchema.partial();

export const updateTaskStatusSchema = z.object({
  status: z.enum(['TODO', 'IN_PROGRESS', 'COMPLETED']),
});

export const taskQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['TODO', 'IN_PROGRESS', 'COMPLETED']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  assignedToId: z.string().optional(),
  customerId: z.string().optional(),
  dealId: z.string().optional(),
  search: z.string().optional(),
  overdue: z.coerce.boolean().optional(),
});

export type CreateTaskDto = z.infer<typeof createTaskSchema>;
export type UpdateTaskDto = z.infer<typeof updateTaskSchema>;
export type UpdateTaskStatusDto = z.infer<typeof updateTaskStatusSchema>;
export type TaskQueryDto = z.infer<typeof taskQuerySchema>;
