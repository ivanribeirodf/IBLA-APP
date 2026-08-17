import { z } from "zod";

export const listEventsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
  // "futuros": eventos que ainda não terminaram; "passados": eventos já encerrados.
  periodo: z.enum(["futuros", "passados"]).optional(),
});
export type ListEventsQuery = z.infer<typeof listEventsQuerySchema>;

export const eventIdParamSchema = z.object({
  id: z.string().uuid("ID inválido."),
});
export type EventIdParam = z.infer<typeof eventIdParamSchema>;

const eventFields = {
  titulo: z.string().trim().min(2, "Título deve ter pelo menos 2 caracteres."),
  descricao: z.string().trim().min(1, "Descrição é obrigatória."),
  dataInicio: z.coerce.date(),
  dataFim: z.coerce.date(),
  local: z.string().trim().min(1, "Local é obrigatório."),
  imagemUrl: z.string().trim().url("URL de imagem inválida.").optional(),
};

export const createEventSchema = z
  .object(eventFields)
  .strict()
  .refine((data) => data.dataFim >= data.dataInicio, {
    message: "dataFim deve ser igual ou posterior a dataInicio.",
    path: ["dataFim"],
  });
export type CreateEventInput = z.infer<typeof createEventSchema>;

export const updateEventSchema = z
  .object({
    titulo: eventFields.titulo.optional(),
    descricao: eventFields.descricao.optional(),
    dataInicio: eventFields.dataInicio.optional(),
    dataFim: eventFields.dataFim.optional(),
    local: eventFields.local.optional(),
    imagemUrl: eventFields.imagemUrl,
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Informe pelo menos um campo para atualizar.",
  })
  .refine(
    (data) =>
      !data.dataInicio || !data.dataFim || data.dataFim >= data.dataInicio,
    {
      message: "dataFim deve ser igual ou posterior a dataInicio.",
      path: ["dataFim"],
    },
  );
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
