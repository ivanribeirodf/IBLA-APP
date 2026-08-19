import { api } from "./api";
import type { Member, PaginatedResponse } from "./types";

export interface ListMembersParams {
  page: number;
  search?: string;
}

const PAGE_SIZE = 20;

export async function listMembers({
  page,
  search,
}: ListMembersParams): Promise<PaginatedResponse<Member>> {
  const { data } = await api.get<PaginatedResponse<Member>>("/members", {
    params: { page, pageSize: PAGE_SIZE, search: search || undefined },
  });
  return data;
}

export async function getMember(id: string): Promise<Member> {
  const { data } = await api.get<{ member: Member }>(`/members/${id}`);
  return data.member;
}

/** Campos que o próprio membro pode editar em si mesmo (ver PUT /members/:id). */
export interface UpdateOwnProfileInput {
  nome?: string;
  email?: string;
  telefone?: string;
  endereco?: string;
  ministerio?: string;
}

export async function updateMember(
  id: string,
  input: UpdateOwnProfileInput,
): Promise<Member> {
  const { data } = await api.put<{ member: Member }>(`/members/${id}`, input);
  return data.member;
}