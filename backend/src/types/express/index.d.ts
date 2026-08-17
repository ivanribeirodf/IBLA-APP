import { Role } from "../../generated/prisma/client";

export interface AuthenticatedUser {
  id: string;
  nome: string;
  email: string;
  papel: Role;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export {};
