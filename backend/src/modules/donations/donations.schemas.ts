import { z } from "zod";

export const createDonationSchema = z
  .object({
    valor: z
      .coerce.number()
      .positive("Valor deve ser maior que zero.")
      .max(1_000_000, "Valor muito alto."),
  })
  .strict();
export type CreateDonationInput = z.infer<typeof createDonationSchema>;

export const listMyDonationsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
});
export type ListMyDonationsQuery = z.infer<typeof listMyDonationsQuerySchema>;

export const listDonationsQuerySchema = z
  .object({
    page: z.coerce.number().int().positive().default(1),
    pageSize: z.coerce.number().int().positive().max(100).default(20),
    status: z.enum(["PENDENTE", "PAGO", "EXPIRADO"]).optional(),
    // Filtro de período por data de criação da doação.
    de: z.coerce.date().optional(),
    ate: z.coerce.date().optional(),
  })
  .refine((data) => !data.de || !data.ate || data.de <= data.ate, {
    message: "'de' deve ser anterior ou igual a 'ate'.",
    path: ["ate"],
  });
export type ListDonationsQuery = z.infer<typeof listDonationsQuerySchema>;
