import { z } from "zod";

export const listPrayerRequestsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
  status: z.enum(["ABERTO", "RESPONDIDO"]).optional(),
});
export type ListPrayerRequestsQuery = z.infer<
  typeof listPrayerRequestsQuerySchema
>;

export const prayerRequestIdParamSchema = z.object({
  id: z.string().uuid("ID inválido."),
});
export type PrayerRequestIdParam = z.infer<
  typeof prayerRequestIdParamSchema
>;

export const createPrayerRequestSchema = z
  .object({
    titulo: z.string().trim().min(2, "Título deve ter pelo menos 2 caracteres."),
    descricao: z.string().trim().min(1, "Descrição é obrigatória."),
    anonimo: z.boolean().default(false),
  })
  .strict();
export type CreatePrayerRequestInput = z.infer<
  typeof createPrayerRequestSchema
>;

export const updatePrayerRequestStatusSchema = z
  .object({
    status: z.enum(["ABERTO", "RESPONDIDO"]),
  })
  .strict();
export type UpdatePrayerRequestStatusInput = z.infer<
  typeof updatePrayerRequestStatusSchema
>;
