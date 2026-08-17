import { z } from "zod";

// O formato específico de token Expo (ExponentPushToken[...]) é validado no
// service via `Expo.isExpoPushToken`, que só existe atrás de um import
// dinâmico (ver src/lib/expoClient.ts) — aqui só garantimos que veio algo.
export const registerPushTokenSchema = z
  .object({
    expoPushToken: z.string().trim().min(1, "Token é obrigatório."),
  })
  .strict();
export type RegisterPushTokenInput = z.infer<typeof registerPushTokenSchema>;
