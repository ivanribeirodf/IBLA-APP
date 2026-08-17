import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL é obrigatório."),
  JWT_SECRET: z
    .string()
    .min(32, "JWT_SECRET deve ter pelo menos 32 caracteres."),
  JWT_EXPIRES_IN: z.string().default("7d"),
  PORT: z.coerce.number().int().positive().default(3000),
  MERCADOPAGO_ACCESS_TOKEN: z
    .string()
    .min(1, "MERCADOPAGO_ACCESS_TOKEN é obrigatório."),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Variáveis de ambiente inválidas:");
  console.error(parsed.error.format());
  process.exit(1);
}

// Falha rápido na inicialização em vez de deixar `undefined` vazar para,
// por exemplo, o JWT_SECRET.
export const env = parsed.data;
