import { z } from 'zod';

const permissionSchema = z.object({
  moduleId: z.string().cuid('Noto\'g\'ri modul ID'),
  canView: z.boolean().default(false),
  canCreate: z.boolean().default(false),
  canEdit: z.boolean().default(false),
  canDelete: z.boolean().default(false),
});

export const createRoleSchema = z.object({
  name: z.string().min(2).max(100).trim(),
  description: z.string().max(255).optional(),
  permissions: z.array(permissionSchema).default([]),
});

export const updateRoleSchema = z.object({
  name: z.string().min(2).max(100).trim().optional(),
  description: z.string().max(255).optional(),
});

export const updatePermissionsSchema = z.object({
  permissions: z.array(permissionSchema).min(1),
});

export type CreateRoleDto = z.infer<typeof createRoleSchema>;
export type UpdateRoleDto = z.infer<typeof updateRoleSchema>;
export type UpdatePermissionsDto = z.infer<typeof updatePermissionsSchema>;
