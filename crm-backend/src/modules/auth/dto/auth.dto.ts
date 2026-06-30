import { z } from 'zod';

export const loginSchema = z.object({
  username: z
    .string({ required_error: 'Username kiritilishi shart' })
    .min(3, 'Username kamida 3 belgi')
    .max(50, 'Username ko\'pi bilan 50 belgi')
    .trim(),
  password: z
    .string({ required_error: 'Parol kiritilishi shart' })
    .min(6, 'Parol kamida 6 belgi'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string({ required_error: 'Refresh token kiritilishi shart' }),
});

export type LoginDto = z.infer<typeof loginSchema>;
export type RefreshTokenDto = z.infer<typeof refreshTokenSchema>;
