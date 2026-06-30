import { z } from 'zod';

export const createCustomerSchema = z.object({
  fullName: z.string().min(2).max(100).trim(),
  company: z.string().max(100).trim().optional(),
  phone: z.string().max(20).trim().optional(),
  address: z.string().max(255).trim().optional(),
  status: z.enum(['LEAD', 'ACTIVE', 'INACTIVE', 'ARCHIVED']).default('LEAD'),
  tags: z.array(z.string().max(50)).default([]),
  notes: z.string().max(2000).optional(),
  ownerId: z.string().cuid('Noto\'g\'ri egasi ID'),
});

export const updateCustomerSchema = createCustomerSchema.partial();

export const customerQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional(),
  status: z.enum(['LEAD', 'ACTIVE', 'INACTIVE', 'ARCHIVED']).optional(),
  tag: z.string().optional(),
  ownerId: z.string().optional(),
  sortBy: z.enum(['createdAt', 'fullName', 'company', 'updatedAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type CreateCustomerDto = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerDto = z.infer<typeof updateCustomerSchema>;
export type CustomerQueryDto = z.infer<typeof customerQuerySchema>;
