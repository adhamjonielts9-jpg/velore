import { z } from 'zod';

export const createDealSchema = z.object({
  title: z.string().min(2).max(150).trim(),
  value: z.coerce.number().min(0).default(0),
  currency: z.string().length(3).default('UZS'),
  stage: z.enum(['LEAD', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST']).default('LEAD'),
  probability: z.coerce.number().int().min(0).max(100).default(0),
  expectedCloseDate: z.coerce.date().optional(),
  notes: z.string().max(2000).optional(),
  customerId: z.string().cuid('Noto\'g\'ri mijoz ID'),
  ownerId: z.string().cuid('Noto\'g\'ri egasi ID'),
});

export const updateDealSchema = createDealSchema.partial();

export const updateDealStageSchema = z.object({
  stage: z.enum(['LEAD', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST']),
});

export const dealQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  stage: z.enum(['LEAD', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST']).optional(),
  customerId: z.string().optional(),
  ownerId: z.string().optional(),
  search: z.string().optional(),
});

export type CreateDealDto = z.infer<typeof createDealSchema>;
export type UpdateDealDto = z.infer<typeof updateDealSchema>;
export type UpdateDealStageDto = z.infer<typeof updateDealStageSchema>;
export type DealQueryDto = z.infer<typeof dealQuerySchema>;
