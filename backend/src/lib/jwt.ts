import jwt from "jsonwebtoken";
import { env } from "../config/env";
import type { Role, User } from "../generated/prisma/client";

export interface AccessTokenPayload {
  sub: string;
  papel: Role;
}

export function signAccessToken(user: Pick<User, "id" | "papel">): string {
  const payload: AccessTokenPayload = { sub: user.id, papel: user.papel };
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, env.JWT_SECRET) as AccessTokenPayload;
}
