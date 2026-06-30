// ============================================================
// ENV CONFIG — barcha environment o'zgaruvchilar bir joyda
// Dastur ishga tushganda noto'g'ri config bo'lsa darhol xato beradi
// ============================================================

import dotenv from 'dotenv';
dotenv.config();

function required(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Environment variable "${key}" is required`);
  return value;
}

function optional(key: string, fallback: string): string {
  return process.env[key] ?? fallback;
}

export const env = {
  node: {
    env: optional('NODE_ENV', 'development'),
    port: parseInt(optional('PORT', '5000'), 10),
    frontendUrl: optional('FRONTEND_URL', 'http://localhost:5173'),
  },
  db: {
    url: required('DATABASE_URL'),
  },
  jwt: {
    accessSecret: required('JWT_ACCESS_SECRET'),
    refreshSecret: required('JWT_REFRESH_SECRET'),
    accessExpiresIn: optional('JWT_ACCESS_EXPIRES_IN', '15m'),
    refreshExpiresIn: optional('JWT_REFRESH_EXPIRES_IN', '7d'),
  },
  bcrypt: {
    saltRounds: parseInt(optional('BCRYPT_SALT_ROUNDS', '12'), 10),
  },
  upload: {
    dir: optional('UPLOAD_DIR', 'uploads'),
    maxFileSizeMb: parseInt(optional('MAX_FILE_SIZE_MB', '10'), 10),
  },
  rateLimit: {
    loginMaxAttempts: parseInt(optional('LOGIN_MAX_ATTEMPTS', '5'), 10),
    loginWindowMinutes: parseInt(optional('LOGIN_WINDOW_MINUTES', '15'), 10),
  },
  superAdmin: {
    username: optional('SUPER_ADMIN_USERNAME', 'admin'),
    password: optional('SUPER_ADMIN_PASSWORD', 'Admin@123456'),
  },
} as const;
