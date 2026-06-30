export interface JwtPayload {
  sub: string;       // user id
  username: string;
  isSuperAdmin: boolean;
  iat?: number;
  exp?: number;
}
