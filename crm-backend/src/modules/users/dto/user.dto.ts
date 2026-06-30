import { z } from 'zod';

const passwordSchema = z
  .string()
  .min(8, 'Parol kamida 8 belgi bo\'lishi kerak')
  .regex(/[A-Z]/, 'Kamida bitta katta harf')
  .regex(/[0-9]/, 'Kamida bitta raqam');

export const createUserSchema = z.object({
  username: z.string().min(3).max(50).trim()
    .regex(/^[a-z0-9_]+$/, 'Faqat kichik harf, raqam va _ ishlatilishi mumkin'),
  password: passwordSchema,
  fullName: z.string().min(2).max(100).trim(),
  department: z.string().max(100).optional(),
  roleId: z.string().cuid('Noto\'g\'ri rol ID'),
});

export const updateUserSchema = z.object({
  fullName: z.string().min(2).max(100).trim().optional(),
  department: z.string().max(100).optional(),
  roleId: z.string().cuid().optional(),
});

export const changePasswordSchema = z.object({
  newPassword: passwordSchema,
});

export const updateStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'BLOCKED']),
});

export const userQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional(),
  status: z.enum(['ACTIVE', 'BLOCKED']).optional(),
  department: z.string().optional(),
});

export type CreateUserDto = z.infer<typeof createUserSchema>;
export type UpdateUserDto = z.infer<typeof updateUserSchema>;
export type ChangePasswordDto = z.infer<typeof changePasswordSchema>;
export type UpdateStatusDto = z.infer<typeof updateStatusSchema>;
export type UserQueryDto = z.infer<typeof userQuerySchema>;
