// ============================================================
// APP ERROR — Barcha custom errorlar shu classdan meros oladi
// ============================================================

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(message: string, statusCode: number, code: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 400, 'VALIDATION_ERROR', details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Tizimga kirish talab etiladi') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Ruxsat yo\'q') {
    super(message, 403, 'FORBIDDEN');
  }
}

export class NotFoundError extends AppError {
  constructor(resource = 'Resurs') {
    super(`${resource} topilmadi`, 404, 'NOT_FOUND');
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409, 'CONFLICT');
  }
}

export class TooManyRequestsError extends AppError {
  constructor(message = 'Juda ko\'p urinish. Keyinroq urinib ko\'ring') {
    super(message, 429, 'TOO_MANY_REQUESTS');
  }
}

export class InvalidCredentialsError extends AppError {
  constructor() {
    super('Login yoki parol noto\'g\'ri', 401, 'INVALID_CREDENTIALS');
  }
}

export class UserBlockedError extends AppError {
  constructor() {
    super('Sizning hisobingiz bloklangan', 403, 'USER_BLOCKED');
  }
}

export class TokenExpiredError extends AppError {
  constructor() {
    super('Token muddati tugagan', 401, 'TOKEN_EXPIRED');
  }
}

export class InvalidTokenError extends AppError {
  constructor() {
    super('Token noto\'g\'ri', 401, 'INVALID_TOKEN');
  }
}
