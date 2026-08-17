import { z } from "zod";

export const createAnnouncementSchema = z
  .object({
    titulo: z.string().trim().min(2, "Título deve ter pelo menos 2 caracteres."),
    corpo: z.string().trim().min(1, "Corpo é obrigatório."),
  })
  .strict();
export type CreateAnnouncementInput = z.infer<typeof createAnnouncementSchema>;
