import { RequestHandler } from "express";
import { loginUser, registerUser } from "./auth.service";
import { loginSchema, registerSchema } from "./auth.schemas";

export const register: RequestHandler = async (req, res) => {
  const input = registerSchema.parse(req.body);
  const result = await registerUser(input);
  res.status(201).json(result);
};

export const login: RequestHandler = async (req, res) => {
  const input = loginSchema.parse(req.body);
  const result = await loginUser(input);
  res.status(200).json(result);
};

/** Retorna o usuário autenticado — útil para o app validar o token salvo. */
export const me: RequestHandler = (req, res) => {
  res.status(200).json({ user: req.user });
};
