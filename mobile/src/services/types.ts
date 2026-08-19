export type Role = "ADMIN" | "MEMBRO" | "LIDER";

/** Espelha o `AuthenticatedUser` retornado pelo backend (ver GET /auth/me). */
export interface User {
  id: string;
  nome: string;
  email: string;
  papel: Role;
}

/** Espelha o `PublicUser` do backend (ver GET /members) — perfil completo. */
export interface Member {
  id: string;
  nome: string;
  email: string;
  telefone: string | null;
  papel: Role;
  dataNascimento: string | null;
  endereco: string | null;
  ministerio: string | null;
  ativo: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Espelha o `Event` do backend (ver GET /events). */
export interface Event {
  id: string;
  titulo: string;
  descricao: string;
  dataInicio: string;
  dataFim: string;
  local: string;
  imagemUrl: string | null;
  criadoPorId: string;
  createdAt: string;
}

export type PrayerRequestStatus = "ABERTO" | "RESPONDIDO";

/** Espelha a resposta de /prayerRequests — já vem sem `autorId` bruto (ver
 * `toPrayerRequestResponse` no backend): autor some quando `anonimo`, e
 * `jaOrei` diz se quem está pedindo já orou por este pedido. */
export interface PrayerRequest {
  id: string;
  titulo: string;
  descricao: string;
  anonimo: boolean;
  status: PrayerRequestStatus;
  prayingCount: number;
  createdAt: string;
  autor: { id: string; nome: string } | null;
  jaOrei: boolean;
}

export type DonationStatus = "PENDENTE" | "PAGO" | "EXPIRADO";

/**
 * Espelha a resposta de POST /donations. `valor` chega como string — o
 * Prisma serializa campos `Decimal` assim (ver `Decimal` no schema), nunca
 * como number.
 */
export interface Donation {
  id: string;
  valor: string;
  status: DonationStatus;
  /** PNG do QR code Pix, em base64 (sem prefixo `data:`). */
  pixQrCode: string;
  /** Código "copia e cola" do Pix. */
  pixCopiaECola: string;
  createdAt: string;
}

/** Espelha GET /donations/me — mesma coisa que `Donation`, mas sem o QR code
 * (a listagem omite ele por ser potencialmente grande e não ser útil ali). */
export type DonationSummary = Omit<Donation, "pixQrCode">;

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: Pagination;
}
