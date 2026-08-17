import { z } from "zod";

export const listMembersQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().trim().min(1).optional(),
});
export type ListMembersQuery = z.infer<typeof listMembersQuerySchema>;

export const memberIdParamSchema = z.object({
  id: z.string().uuid("ID inválido."),
});
export type MemberIdParam = z.infer<typeof memberIdParamSchema>;

// Campos de perfil que o próprio membro pode editar.
const profileFields = {
  nome: z.string().trim().min(2, "Nome deve ter pelo menos 2 caracteres.").optional(),
  email: z.string().trim().toLowerCase().email("E-mail inválido.").optional(),
  telefone: z.string().trim().min(1).optional(),
  dataNascimento: z.coerce.date().optional(),
  endereco: z.string().trim().min(1).optional(),
  ministerio: z.string().trim().min(1).optional(),
};

export const updateMemberSelfSchema = z
  .object(profileFields)
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Informe pelo menos um campo para atualizar.",
  });
export type UpdateMemberSelfInput = z.infer<typeof updateMemberSelfSchema>;

// Além do próprio perfil, um admin também pode alterar papel e status ativo/inativo.
export const updateMemberAdminSchema = z
  .object({
    ...profileFields,
    papel: z.enum(["ADMIN", "MEMBRO", "LIDER"]).optional(),
    ativo: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Informe pelo menos um campo para atualizar.",
  });
export type UpdateMemberAdminInput = z.infer<typeof updateMemberAdminSchema>;
